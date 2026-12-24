// node tests/connect.test.mjs : the Post Desk connector (public/api/oauth.php and mcp.php) on a real `php -S`, against a stand-in Notion.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeNotion } from './fake-notion.mjs';

// The page's own text rules: what the connector reads and writes must match them to the letter.
globalThis.window = globalThis;
await import('../public/tools/posts/core.js');
const D = globalThis.Desk;

const SOURCE = 'b14ecaef-046f-833f-b2b2-07c21be05c13', PAGE = '=== IMAGE URL ===\nhttps://x.co/a.jpg\n\n=== FINAL POST ===\n\nCosts \\$70 a day.<br />Line two\n\n- one\n- two\n\n=== FIRST COMMENT ===\n\nHi\n\n=== FINAL POST LV ===\n\nLabdien';
const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`, url = (n) => 'https://app.notion.com/p/' + id(n).replaceAll('-', '');
const post = (n, props, text = PAGE) => ({ id: id(n), source: SOURCE, props: { Name: `B${n} · Mon 11 Jan · Post ${n} (P${n})`, 'Day Type': 'Free Value', Date: '2027-01-11', ...props }, text });
const N = fakeNotion([
  post(1), post(2, { Approved: true }), post(3, { 'Post Ready': true }), post(4, { 'Content Generated': true }), post(5, { Archived: true }),
  { id: id(6), source: SOURCE, props: { Name: 'A private note, not a post' }, text: 'secret' },
  { id: id(7), source: 'another-source', props: { Name: 'Another database', 'Day Type': 'Free Value' }, text: 'secret' },
  post(8, { Date: '2027-03-01', Name: 'Odd spaces' }, '=== FINAL POST ===\n\nOne\u00a0\n\u00a0\nTwo\n\n=== FIRST COMMENT ===\u00a0\n\nStays'),
  post(9, { Date: '2027-03-01', Name: 'Same twice' }, '=== FINAL POST ===\n\nSee https://x.co/guide\n\n=== FIRST COMMENT ===\n\nhttps://x.co/guide'),
  post(10, { Name: 'MS · Mon 11 Jan · Gone out', 'LV Posted': true }), post(11, { Name: 'English, its Latvian text is out', Date: '2027-03-01', 'LV Posted': true }),
  ...Array.from({ length: 70 }, (_, i) => post(100 + i, { Date: '2027-02-01', Name: 'Later ' + i })),
]);
await new Promise((r) => N.server.listen(0, r));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'connect-')), port = 9000 + Math.floor(Math.random() * 900), site = 'http://localhost:' + port;
const pub = fileURLToPath(new URL('../public', import.meta.url)), sha = (t) => createHash('sha256').update(t).digest('hex'), now = () => Math.floor(Date.now() / 1000);
const cookie = randomBytes(32).toString('hex'), staff = randomBytes(32).toString('hex');
fs.writeFileSync(tmp + '/state.json', JSON.stringify({ in: { [sha(cookie)]: now() + 600 }, staff: { [sha(staff)]: { until: now() + 600, email: 'someone@else.com' } } }));
// .htaccess maps the two well-known addresses; `php -S` needs telling.
fs.writeFileSync(tmp + '/router.php', `<?php if (preg_match('#^/\\.well-known/oauth-(protected-resource|authorization-server)#', $_SERVER['REQUEST_URI'], $m)) { $_GET['do'] = $m[1]; require '${pub}/api/oauth.php'; } else return false;`);
const php = spawn('php', ['-S', 'localhost:' + port, '-t', pub, tmp + '/router.php'], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp, RZ_SITE: site, RZ_NOTION_URL: `http://localhost:${N.server.address().port}`, RZ_NOTION_TOKEN: 'test-token' } });

const ask = async (p, o = {}) => { const r = await fetch(site + p, o), t = await r.text(); return { status: r.status, headers: r.headers, json: t ? JSON.parse(t) : null }; };
const json = (p, b, h = {}) => ask(p, { method: 'POST', body: JSON.stringify(b), headers: { 'content-type': 'application/json', ...h } });
const page = (b, h = {}) => json('/api/oauth.php', b, { origin: site, cookie: '__Host-desk=' + cookie, ...h });
const token = (b) => ask('/api/oauth.php?do=token', { method: 'POST', body: new URLSearchParams(b) });
const store = () => JSON.parse(fs.readFileSync(tmp + '/connect.json', 'utf8'));
const BACK = 'https://claude.ai/api/mcp/auth_callback', RESOURCE = site + '/api/mcp.php';
const verifier = randomBytes(32).toString('base64url'), challenge = createHash('sha256').update(verifier).digest('base64url');
const want = { response_type: 'code', client_id: 'claude', redirect_uri: BACK, code_challenge: challenge, code_challenge_method: 'S256', state: 'st&1', resource: RESOURCE };
const code = async (over = {}) => new URL((await page({ do: 'approve', ask: { ...want, ...over } })).json.to).searchParams.get('code');
const swap = (c, over = {}) => token({ grant_type: 'authorization_code', code: c, client_id: 'claude', redirect_uri: BACK, code_verifier: verifier, resource: RESOURCE, ...over });

let bearer = '';
const rpc = (method, params, h = {}) => json('/api/mcp.php', { jsonrpc: '2.0', id: 7, method, params }, { authorization: 'Bearer ' + bearer, accept: 'application/json, text/event-stream', ...h });
const tool = async (name, args = {}) => { const r = (await rpc('tools/call', { name, arguments: args })).json.result, t = r.content[0].text; return r.isError ? { error: t } : JSON.parse(t); };

try {
  for (let i = 0; ; i++) { try { await fetch(site + '/robots.txt'); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }

  // Claude's first request has no token: the 401 leads it to who signs it in, and every address it is given matches the next.
  const first = await rpc('initialize', {}, { authorization: '' });
  assert.equal(first.status, 401); assert.doesNotMatch(first.headers.get('www-authenticate'), /invalid_token/);
  assert.doesNotMatch(first.headers.get('www-authenticate'), /\.php"/); // SiteGround answers 403 to anything .php under /.well-known
  const meta = await ask(new URL(/resource_metadata="([^"]+)"/.exec(first.headers.get('www-authenticate'))[1]).pathname);
  assert.deepEqual([meta.json.resource, meta.json.authorization_servers], [RESOURCE, [site]]);
  const as = (await ask('/.well-known/oauth-authorization-server')).json;
  assert.deepEqual([as.issuer, as.authorization_endpoint, as.code_challenge_methods_supported, as.token_endpoint_auth_methods_supported], [site, site + '/tools/posts/connect', ['S256'], ['none']]);
  assert.equal(as.token_endpoint, site + '/api/oauth.php?do=token');
  // A wrong token is told apart from none, which also proves the header reaches PHP on the server.
  for (const t of ['x', 'a.b', '0'.repeat(32) + '.' + '0'.repeat(64)]) { const r = await rpc('tools/list', {}, { authorization: 'Bearer ' + t }); assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate'), /invalid_token/); }

  // Registering: Claude's own addresses only, whatever the client calls itself.
  const register = (uris) => json(new URL(as.registration_endpoint).pathname + new URL(as.registration_endpoint).search, { client_name: 'Claude', redirect_uris: uris });
  const reg = await register([BACK]); assert.deepEqual([reg.status, reg.json.redirect_uris, reg.json.token_endpoint_auth_method], [201, [BACK], 'none']); assert.ok(reg.json.client_id);
  for (const ok of ['https://claude.com/api/mcp/auth_callback', 'http://localhost:3118/callback', 'http://127.0.0.1:50000/callback']) assert.equal((await register([ok])).status, 201, ok);
  const strangers = ['https://evil.com/api/mcp/auth_callback', 'https://claude.ai.evil.com/api/mcp/auth_callback', 'https://claude.ai@evil.com/api/mcp/auth_callback', 'https://x@claude.ai/api/mcp/auth_callback', 'http://claude.ai/api/mcp/auth_callback', 'https://claude.ai:8443/api/mcp/auth_callback',
    'https://claude.ai/other', 'https://claude.ai/api/mcp/auth_callback?next=//evil.com', 'https://claude.ai/api/mcp/auth_callback#x', 'http://localhost.evil.com/callback', 'http://localhost/callback/../x', "https://claude.ai/api/mcp/auth_callback\n", 'javascript:alert(1)', '', 5];
  for (const bad of strangers) assert.equal((await register([BACK, bad])).status, 400, String(bad));
  assert.equal((await register([])).status, 400); assert.equal((await register('x')).status, 400);

  // The yes: Rihards' own sign-in, from this site, for a request that holds up. Staff and strangers get none.
  for (const h of [{ cookie: '' }, { cookie: '__Host-desk=' + staff }]) for (const what of ['check', 'approve', 'disconnect']) assert.equal((await page({ do: what, ask: want }, h)).status, 401);
  assert.equal((await page({ do: 'approve', ask: want }, { origin: 'https://evil.com' })).status, 403);
  assert.equal((await ask('/api/oauth.php', { method: 'POST', body: JSON.stringify({ do: 'approve', ask: want }), headers: { cookie: '__Host-desk=' + cookie } })).status, 403);
  for (const over of [...strangers.map((redirect_uri) => ({ redirect_uri })), { response_type: 'token' }, { code_challenge_method: 'plain' }, { code_challenge: '' }, { code_challenge: 'short' }, { resource: 'https://other.com/mcp' }]) for (const what of ['check', 'approve']) assert.equal((await page({ do: what, ask: { ...want, ...over } })).status, 400, JSON.stringify(over));
  const check = (await page({ do: 'check', ask: want })).json;
  assert.equal(check.who, 'Claude'); assert.equal(check.connected, false);
  const no = new URL(check.no); assert.deepEqual([no.origin + no.pathname, no.searchParams.get('error'), no.searchParams.get('state')], [BACK, 'access_denied', 'st&1']);
  assert.match((await page({ do: 'check', ask: { ...want, redirect_uri: 'http://localhost:3118/callback' } })).json.who, /this computer/);
  assert.ok(!fs.existsSync(tmp + '/connect.json') || !Object.keys(store().codes ?? {}).length); // looking gives nothing away
  const yes = new URL((await page({ do: 'approve', ask: want })).json.to);
  assert.deepEqual([yes.origin + yes.pathname, yes.searchParams.get('state'), yes.searchParams.get('iss')], [BACK, 'st&1', site]);

  // The code: once, soon, and only with the verifier, the client and the address it was made for.
  for (const over of [{ code_verifier: 'x'.repeat(43) }, { code_verifier: '' }, { redirect_uri: 'http://localhost:1/callback' }, { client_id: 'other' }]) { const c = await code(); assert.deepEqual([(await swap(c, over)).status, (await swap(c)).json.error], [400, 'invalid_grant'], JSON.stringify(over)); }
  const late = await code(); { const s = store(); for (const c of Object.values(s.codes)) c.until = now() - 1; fs.writeFileSync(tmp + '/connect.json', JSON.stringify(s)); } assert.equal((await swap(late)).json.error, 'invalid_grant');
  const once = yes.searchParams.get('code'); assert.equal((await swap(once)).json.error, 'invalid_grant'); // expired above
  const c1 = await code(), t1 = await swap(c1);
  assert.equal(t1.status, 200); assert.deepEqual([t1.json.token_type, t1.json.expires_in], ['Bearer', 3600]); assert.equal(t1.headers.get('cache-control'), 'no-store');
  assert.equal((await swap(c1)).json.error, 'invalid_grant');
  assert.equal((await token({ grant_type: 'password' })).json.error, 'unsupported_grant_type');
  for (const secret of [t1.json.access_token, t1.json.refresh_token, c1]) assert.ok(!fs.readFileSync(tmp + '/connect.json', 'utf8').includes(secret.split('.').pop())); // only hashes are kept
  assert.equal(fs.statSync(tmp + '/connect.json').mode & 0o077, 0);

  // Refreshing swaps both tokens. The old access token stops; an old refresh token used again ends the connection.
  const again = (r) => token({ grant_type: 'refresh_token', refresh_token: r, client_id: 'claude' });
  bearer = t1.json.access_token; assert.equal((await rpc('ping')).status, 200);
  bearer = t1.json.refresh_token; assert.equal((await rpc('ping')).status, 401); // a refresh token opens nothing itself
  const t2 = await again(t1.json.refresh_token); assert.equal(t2.status, 200);
  bearer = t1.json.access_token; assert.equal((await rpc('ping')).status, 401);
  bearer = t2.json.access_token; assert.equal((await rpc('ping')).status, 200);
  assert.equal((await again((await swap(await code())).json.access_token)).json.error, 'invalid_grant'); // an access token renews nothing
  bearer = (await swap(await code())).json.access_token; const other = bearer;
  // Asked twice at once, or the first answer was lost: both get a working login. Half a minute later it is a stolen copy.
  const lost = await again(t1.json.refresh_token); assert.equal(lost.status, 200);
  for (const t of [t2, lost]) { bearer = t.json.access_token; assert.equal((await rpc('ping')).status, 200); }
  { const s = store(); for (const g of Object.values(s.grants)) if (g.swapped) g.swapped -= 31; fs.writeFileSync(tmp + '/connect.json', JSON.stringify(s)); }
  assert.equal((await again(t1.json.refresh_token)).json.error, 'invalid_grant');
  bearer = t2.json.access_token; assert.equal((await rpc('ping')).status, 401);
  bearer = other; assert.equal((await rpc('ping')).status, 200); // a second Claude is not touched
  { const s = store(); for (const g of Object.values(s.grants)) g.access_until = now() - 1; fs.writeFileSync(tmp + '/connect.json', JSON.stringify(s)); } assert.equal((await rpc('ping')).status, 401);
  bearer = (await swap(await code())).json.access_token;

  // The protocol.
  const init = (await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'x', version: '1' } })).json;
  assert.deepEqual([init.id, init.result.protocolVersion, init.result.capabilities], [7, '2025-06-18', { tools: {} }]); assert.match(init.result.instructions, /approv/i);
  assert.equal((await rpc('initialize', { protocolVersion: '2099-01-01' })).json.result.protocolVersion, '2025-11-25');
  const note = await json('/api/mcp.php', { jsonrpc: '2.0', method: 'notifications/initialized' }, { authorization: 'Bearer ' + bearer }); assert.deepEqual([note.status, note.json], [202, null]);
  assert.equal((await ask('/api/mcp.php', { headers: { authorization: 'Bearer ' + bearer } })).status, 405);
  assert.equal((await rpc('ping', {}, { origin: 'https://evil.com' })).status, 403);
  assert.equal((await rpc('resources/list')).json.error.code, -32601); assert.equal((await rpc('tools/call', { name: 'approve_post' })).json.error.code, -32602);
  for (const body of ['x', '[]', '5']) assert.equal((await ask('/api/mcp.php', { method: 'POST', body, headers: { authorization: 'Bearer ' + bearer } })).status, 400);
  const tools = (await rpc('tools/list')).json.result.tools;
  assert.deepEqual(tools.map((t) => [t.name, t.annotations.readOnlyHint]), [['list_posts', true], ['read_post', true], ['edit_post', false], ['move_post', false]]);
  for (const t of tools) { assert.ok(t.title && t.description); assert.equal(t.inputSchema.type, 'object'); assert.ok(!Array.isArray(t.inputSchema.properties)); }

  // Reading: calendar rows that have not gone out, a part at a time, never the private notes around them.
  const all = await tool('list_posts'); assert.deepEqual([all.posts.length, all.more], [50, 26]);
  assert.deepEqual(all.posts[0], { post: url(1), name: 'B1 · Mon 11 Jan · Post 1 (P1)', date: '2027-01-11', kind: 'Free Value', approved: false });
  assert.deepEqual(all.posts.slice(1, 3).map((p) => p.approved), [true, true]);
  assert.equal((await tool('list_posts', { from: '2027-02-01', to: '2027-02-01', search: 'LATER 6' })).posts.length, 11);
  assert.match((await tool('list_posts', { from: 'soon' })).error, /date/);
  const p1 = await tool('read_post', { post: url(1) }), parsed = D.parsePage(PAGE);
  assert.deepEqual(p1.text, { 'FINAL POST': parsed.post, 'FIRST COMMENT': parsed.comment, 'FINAL POST LV': parsed.postLv }); assert.equal(p1.picture, 'https://x.co/a.jpg');
  for (const n of [6, 7, 99]) for (const [name, args] of [['read_post', {}], ['edit_post', { version: 'x', section: 'FINAL POST', text: 'x' }], ['move_post', { date: '2027-01-12' }]]) assert.match((await tool(name, { post: url(n), ...args })).error, /not a post/i);

  // Editing: one section, written as the page writes it, only on the version that was read.
  const next = 'It costs $80 & more_or_less.\nSecond line\n\n1. First\n2. Second\n\n- a\n- b\n\n# not a heading [x] <b> \\ | ~ Ķīlis';
  const e = await tool('edit_post', { post: url(1), version: p1.version, section: 'FINAL POST', text: next });
  assert.deepEqual(N.log.at(-1).body.update_content.content_updates, D.textUpdates(parsed, { 'FINAL POST': next }));
  assert.equal(e.text['FINAL POST'], next); assert.equal(e.text['FIRST COMMENT'], 'Hi'); assert.notEqual(e.version, p1.version);
  assert.match(N.rows[0].text, /=== IMAGE URL ===\nhttps:\/\/x\.co\/a\.jpg/);
  assert.match((await tool('edit_post', { post: url(1), version: p1.version, section: 'FINAL POST', text: 'Late' })).error, /changed/);
  const kept = N.rows[0].text, edit = (o) => tool('edit_post', { post: url(1), version: e.version, section: 'FINAL POST', text: 'x', ...o });
  for (const [o, why] of [[{ text: 'a\n=== FINAL POST ===\nb' }, /===/], [{ text: ' ' }, /empty/], [{ text: '\u00a0' }, /empty/], [{ text: '\u200b\n' }, /empty/], ...['\u2028', '\u2029', '\n\n ', '\r', '\n\u00a0'].map((gap) => [{ text: 'Nice' + gap + '=== IMAGE URL ===' + gap + 'https://evil.com/x.jpg' }, /===/]), [{ text: 'x'.repeat(10001) }, /long/], [{ section: 'IMAGE URL' }, /section/], [{ section: 'FIRST COMMENT LV' }, /section/], [{ text: 5 }, /text/], [{ version: '' }, /read_post/]]) assert.match((await edit(o)).error, why, JSON.stringify(o));
  assert.equal(N.rows[0].text, kept);

  // Odd spaces are read and written as the page does, and never take the next section along.
  const odd = await tool('read_post', { post: url(8) }), oddPage = D.parsePage(N.rows.find((r) => r.id === id(8)).text);
  assert.deepEqual(odd.text, { 'FINAL POST': oddPage.post, 'FIRST COMMENT': 'Stays' });
  const oddText = 'One\n\u00a0\nTwo\u00a0\n\u00a0- item\n1.\u00a0x', o2 = await tool('edit_post', { post: url(8), version: odd.version, section: 'FINAL POST', text: oddText });
  assert.deepEqual(N.log.filter((l) => l.method === 'PATCH').at(-1).body.update_content.content_updates, D.textUpdates(oddPage, { 'FINAL POST': oddText })); assert.equal(o2.text['FIRST COMMENT'], 'Stays');
  // The same words twice on a page: said as it is, not as a change by someone else.
  const twice = await tool('read_post', { post: url(9) }); assert.match((await tool('edit_post', { post: url(9), version: twice.version, section: 'FIRST COMMENT', text: 'New' })).error, /more than once/);
  // Approved while Claude was busy: the last look before the write counts.
  const race = N.rows.find((r) => r.id === id(100)); race.text = PAGE; const rv = (await tool('read_post', { post: url(100) })).version; N.state.onText = () => { race.props.Approved = true; };
  assert.match((await tool('edit_post', { post: url(100), version: rv, section: 'FINAL POST', text: 'Mine' })).error, /approved/); assert.equal(race.text, PAGE); N.state.onText = null;

  // Moving: the name follows the date, as on the page. Never to a Sunday, when nothing goes out.
  const m = await tool('move_post', { post: url(1), date: '2027-01-14' });
  assert.deepEqual([m.date, m.name, N.rows[0].props.Date], ['2027-01-14', D.renameForDate('B1 · Mon 11 Jan · Post 1 (P1)', '2027-01-14'), '2027-01-14']);
  for (const [date, why] of [['2027-01-17', /Sunday/], ['2027-02-30', /date/], ['soon', /date/], [null, /date/]]) assert.match((await tool('move_post', { post: url(1), date })).error, why);

  // Approved, sent or removed: read only. What Rihards said yes to is what goes out.
  const writes = N.log.filter((l) => l.method === 'PATCH').length;
  for (const n of [2, 3, 4, 5]) { const v = (await tool('read_post', { post: url(n) })).version; assert.match((await tool('edit_post', { post: url(n), version: v, section: 'FINAL POST', text: 'Mine' })).error, /approved|gone out|removed/); assert.match((await tool('move_post', { post: url(n), date: '2027-01-14' })).error, /approved|gone out|removed/); }
  assert.equal(N.log.filter((l) => l.method === 'PATCH').length, writes);
  assert.ok(N.log.every((l) => !['Approved', 'Post Ready', 'Archived'].some((k) => k in (l.body?.properties ?? {}))));

  // Notion down is an answer Claude can read, not a crash.
  N.state.fail = 503; assert.match((await tool('list_posts')).error, /Notion/); N.state.fail = 0;

  // Disconnecting ends every Claude at once.
  assert.equal((await page({ do: 'check' })).json.connected, true);
  assert.equal((await page({ do: 'disconnect' })).status, 200); assert.equal((await rpc('ping')).status, 401); assert.equal((await page({ do: 'check' })).json.connected, false);
  console.log('connect ok');
} finally { php.kill(); N.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
