// node tests/connect.test.mjs : the Post Desk connector (public/api/oauth.php and mcp.php) on a real `php -S`, with posts of its own and a stand-in Zernio.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeZernio } from './fake-zernio.mjs';

const Z = fakeZernio(); await new Promise((r) => Z.server.listen(0, r));
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const made = (id, o = {}) => ({ id, rev: 3, updated: 1, kind: 'post', title: 'Post ' + id, date: day(20), time: '09:00', account: 'me', networks: ['linkedin', 'x'], text: 'Costs $70 a day.\nLine two', x: [], threads: [], comment: 'Hi', media: ['https://x.co/a.jpg'], notes: 'Mine', approved: false, trashed: 0, sent: false, zernio: {}, ...o });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'connect-')), port = 9000 + Math.floor(Math.random() * 900), site = 'http://localhost:' + port;
const pub = fileURLToPath(new URL('../public', import.meta.url)), sha = (t) => createHash('sha256').update(t).digest('hex'), now = () => Math.floor(Date.now() / 1000);
const cookie = randomBytes(32).toString('hex'), staff = randomBytes(32).toString('hex');
fs.writeFileSync(tmp + '/state.json', JSON.stringify({ in: { [sha(cookie)]: now() + 600 }, staff: { [sha(staff)]: { until: now() + 600, email: 'someone@else.com' } } }));
const LIVE = { linkedin: { try: 1, id: 'z1', status: 'published', url: 'https://live/1' } };
fs.writeFileSync(tmp + '/posts.json', JSON.stringify({ posts: [made('a'), made('ok', { approved: true }), made('out', { sent: true, approved: true, networks: ['linkedin'], zernio: LIVE, date: day(-3) }), made('gone', { trashed: 5 }), made('idea', { kind: 'idea', date: '' }), ...Array.from({ length: 70 }, (_, i) => made('later' + i, { title: 'Later ' + i, date: day(40) }))] }));
// .htaccess maps the two well-known addresses; `php -S` needs telling.
fs.writeFileSync(tmp + '/router.php', `<?php if (preg_match('#^/\\.well-known/oauth-(protected-resource|authorization-server)#', $_SERVER['REQUEST_URI'], $m)) { $_GET['do'] = $m[1]; require '${pub}/api/oauth.php'; } else return false;`);
const php = spawn('php', ['-S', 'localhost:' + port, '-t', pub, tmp + '/router.php'], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp, RZ_SITE: site, RZ_ZERNIO_URL: `http://localhost:${Z.server.address().port}`, RZ_ZERNIO_KEY: 'test-key' } });

const ask = async (p, o = {}) => { const r = await fetch(site + p, o), t = await r.text(); return { status: r.status, headers: r.headers, json: t ? JSON.parse(t) : null }; };
const json = (p, b, h = {}) => ask(p, { method: 'POST', body: JSON.stringify(b), headers: { 'content-type': 'application/json', ...h } });
const page = (b, h = {}) => json('/api/oauth.php', b, { origin: site, cookie: '__Host-desk=' + cookie, ...h });
const token = (b) => ask('/api/oauth.php?do=token', { method: 'POST', body: new URLSearchParams(b) });
const kept = () => JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8'));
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
  assert.deepEqual(tools.map((t) => [t.name, t.annotations.readOnlyHint]), [['list_posts', true], ['read_post', true], ['create_post', false], ['edit_post', false], ['move_post', false], ['save_feedback', false], ['list_feedback', true], ['upload_link', false]]);
  for (const t of tools) { assert.ok(t.title && t.description); assert.equal(t.inputSchema.type, 'object'); assert.ok(!Array.isArray(t.inputSchema.properties)); }

  // Reading: what is coming up, a part at a time; the ideas, what is out with its links, and the deleted ones when asked.
  const all = await tool('list_posts'); assert.deepEqual([all.posts.length, all.more], [50, 22]);
  assert.deepEqual(all.posts[0], { post: 'a', title: 'Post a', date: day(20), time: '09:00', account: 'me', kind: 'post', approved: false, link: 'https://rihardszeila.com/tools/posts#a' });
  assert.deepEqual((await tool('list_posts', { from: day(40), to: day(40), search: 'LATER 6' })).posts.length, 11);
  for (const [show, id] of [['ideas', 'idea'], ['published', 'out'], ['deleted', 'gone']]) assert.deepEqual((await tool('list_posts', { show })).posts.map((p) => p.post), [id]);
  assert.deepEqual((await tool('list_posts', { show: 'published' })).posts[0].live, { linkedin: 'https://live/1' });
  assert.match((await tool('list_posts', { from: 'soon' })).error, /date/i);
  const a1 = await tool('read_post', { post: 'a' }); assert.deepEqual([a1.version, a1.text, a1.comment, a1.media, a1.networks, a1.notes, a1.x, a1.x_automatic], [3, 'Costs $70 a day.\nLine two', 'Hi', ['https://x.co/a.jpg'], ['linkedin', 'x'], 'Mine', undefined, ['Costs $70 a day.\nLine two']]);
  assert.equal((await tool('read_post', { post: 'https://rihardszeila.com/tools/posts#a' })).post, 'a');
  for (const [name, args] of [['read_post', {}], ['edit_post', { version: 1, text: 'x' }], ['move_post', { date: day(21) }]]) assert.match((await tool(name, { post: 'nope', ...args })).error, /no post/i);

  // Editing: only what is sent, only on the version that was read.
  const next = 'It costs $80 & more_or_less.\n\n1. First\n\n# not a heading <b> Ķīlis', e = await tool('edit_post', { post: 'a', version: 3, text: next, x: ['One', 'Two'] });
  assert.deepEqual([e.version, e.text, e.x, e.comment, e.title], [4, next, ['One', 'Two'], 'Hi', 'Post a']);
  assert.match((await tool('edit_post', { post: 'a', version: 3, text: 'Late' })).error, /changed/);
  for (const [o, why] of [[{ version: undefined, text: 'x' }, /read_post/], [{}, /nothing to change/i], [{ text: 5 }, /text/], [{ media: ['http://x.co/a.jpg'] }, /media/], [{ networks: ['tiktok'] }, /networks/], [{ approved: true }, /approved/], [{ date: day(30) }, /move_post/]]) assert.match((await tool('edit_post', { post: 'a', version: 4, ...o })).error, why, JSON.stringify(o));
  assert.equal((await tool('read_post', { post: 'a' })).version, 4);

  // Writing a new one: a draft, whatever is sent along.
  const n = await tool('create_post', { title: 'New', text: 'Words', date: day(9), asked: true, media: ['https://x.co/b.jpg'] }); assert.deepEqual([n.version, n.approved, n.date, n.account, n.networks.length], [1, false, day(9), 'me', 4]); assert.ok(kept().posts.some((p) => p.id === n.post && !p.approved));
  { // Claude's own new version counts as made from the text as it is now, also a short post saved again word for word.
    const of = (id) => kept().posts.find((p) => p.id === id).adapted, s = await tool('create_post', { text: 'Short', notes: `X OF ${n.post}: list`, networks: ['x'] }), first = of(s.post);
    const m = await tool('edit_post', { post: n.post, version: 1, x: ['On X'] }), made = of(n.post); assert.ok(made && made === first);
    const c = await tool('edit_post', { post: n.post, version: m.version, text: 'Other words' }); assert.equal(of(n.post), made);
    await tool('edit_post', { post: n.post, version: c.version, x: ['On X again'] }); assert.notEqual(of(n.post), made); assert.equal(of(s.post), first);
    await tool('edit_post', { post: s.post, version: 1, text: 'Short' }); assert.equal(of(s.post), of(n.post));
  }
  const i = await tool('create_post', { kind: 'idea', title: 'Think of it', notes: 'Why' }); assert.equal(i.kind, 'idea');
  assert.match((await tool('create_post', { text: 'x', approved: true })).error, /approved/); assert.match((await tool('create_post', {})).error, /nothing/i);

  // A keyword and its guide: for Mārketinga Skola only.
  const kw = await tool('create_post', { account: 'ms', text: 'Komentē META', media: ['https://x.co/b.jpg'] }); assert.match(kw.not_ready.join(' '), /META/); const kw2 = await tool('edit_post', { post: kw.post, version: 1, keyword: 'META', guide: 'https://marketingaskola.lv/x' }); assert.deepEqual([kw2.keyword, kw2.guide, kw2.not_ready], ['META', 'https://marketingaskola.lv/x', []]);
  assert.match((await tool('create_post', { text: 'x', keyword: 'META' })).error, /keyword/);

  // Moving: another day, another time, or no day.
  const m = await tool('move_post', { post: 'a', date: day(21), time: '18:30', asked: true }); assert.deepEqual([m.date, m.time], [day(21), '18:30']); assert.equal((await tool('move_post', { post: 'a', date: '' })).date, '');
  for (const [o, why] of [[{ date: '2027-02-30' }, /date/i], [{ date: day(1), time: '9' }, /time/i], [{ date: null }, /date/i]]) assert.match((await tool('move_post', { post: 'a', asked: true, ...o })).error, why);

  // A LinkedIn post of Rihards gets a day only after the readers passed it, or when Rihards named the day. Ideas, X posts and Mārketinga Skola are left alone.
  const unread = await tool('create_post', { text: 'Nobody read me', notes: 'REVIEWER 2027-01-02: NOT YET, 5 of 10. A PASS would be nice' });
  for (const r of [await tool('create_post', { text: 'x', date: day(4) }), await tool('move_post', { post: unread.post, date: day(4) })]) assert.match(r.error, /Nobody has read/);
  assert.equal(kept().posts.find((p) => p.id === unread.post).date, '');
  for (const o of [{ account: 'ms' }, { kind: 'idea' }, { networks: ['x'] }, { notes: 'REVIEWER 2027-01-02: PASS, 8 of 10' }]) assert.equal((await tool('create_post', { text: 'x', date: day(4), ...o })).date, day(4));

  // What Rihards said about a post is there when Claude reads it. A new text answers what was said about the text, and only that; a second try counts instead of the first.
  const desk = async (b) => { const r = await json('/api/posts.php', b, { origin: site, cookie: '__Host-desk=' + cookie }); assert.equal(r.status, 200, JSON.stringify([b, r.json])); return r.json.post ?? r.json; };
  let f = await tool('create_post', { title: 'Talked about', text: 'A' }); assert.equal(f.feedback, undefined);
  await desk({ do: 'say', id: f.post, rev: 1, about: 'text', say: 'Shorter' }); await desk({ do: 'say', id: f.post, rev: 2, about: 'picture', say: 'Show the tube' });
  f = await tool('read_post', { post: f.post }); assert.deepEqual(f.feedback, [{ about: 'text', said: 'Shorter', open: true }, { about: 'picture', said: 'Show the tube', open: true }]);
  f = await tool('edit_post', { post: f.post, version: f.version, notes: 'n' }); assert.ok(f.feedback.every((x) => x.open)); f = await tool('edit_post', { post: f.post, version: f.version, text: 'B' }); assert.deepEqual(f.feedback.map((x) => x.open), [false, true]);
  f = await tool('edit_post', { post: f.post, version: f.version, text: 'B2' }); await desk({ do: 'say', id: f.post, rev: f.version, about: 'text', say: 'Warmer' }); f = await tool('edit_post', { post: f.post, version: f.version + 1, text: 'C' });
  const sent = async (name, type, to, body = name) => { const d = new FormData(); d.set('file', new Blob([body], { type }), name); const r = await fetch(to, { method: 'POST', body: d }); return { status: r.status, json: await r.json() }; };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const link = (await tool('upload_link')).upload; assert.match(link, new RegExp(`^${site}/api/media\\.php/[0-9a-f]{64}$`)); assert.ok(!fs.readFileSync(tmp + '/uploads.json', 'utf8').includes(link.split('/').pop())); assert.equal(fs.statSync(tmp + '/uploads.json').mode & 0o077, 0);
  const got = await sent('a.png', 'image/png', link, png); assert.equal(got.status, 200); assert.match(got.json.url, /\/api\/media\.php\/[0-9a-f]{32}\.png$/); assert.equal((await fetch(got.json.url)).headers.get('content-type'), 'image/png');
  assert.equal((await sent('a.png', 'image/png', link, png)).status, 403); // once
  for (const key of ['', '0'.repeat(64), got.json.url.split('/').pop()]) assert.equal((await sent('a.png', 'image/png', site + '/api/media.php/' + key, png)).status, 403, key);
  assert.equal((await sent('a.php', 'image/png', (await tool('upload_link')).upload, '<?php echo 1;')).status, 400);
  { const old = (await tool('upload_link')).upload, s = JSON.parse(fs.readFileSync(tmp + '/uploads.json', 'utf8')); for (const k in s) s[k] = now() - 1; fs.writeFileSync(tmp + '/uploads.json', JSON.stringify(s)); assert.equal((await sent('a.png', 'image/png', old, png)).status, 403); }
  f = await tool('edit_post', { post: f.post, version: f.version, media: [got.json.url] }); assert.ok(f.feedback.every((x) => !x.open));

  // Reading it back to learn from: the newest first, with the text before, Claude's, and today's where that is another one. Also about a post that is gone.
  await desk({ do: 'save', id: f.post, rev: f.version, set: { text: 'C by hand' } }); await desk({ do: 'say', id: f.post, rev: f.version + 1, about: 'note', say: 'Better' });
  const said = await tool('list_feedback'), of2 = Object.fromEntries(said.feedback.map((x) => [x.said, x])); assert.equal(said.more, 0); assert.deepEqual(said.thrown_out, []); assert.equal(new Set(said.feedback.map((x) => x.id)).size, 4);
  assert.deepEqual([of2.Shorter, of2.Warmer, of2['Show the tube'], of2.Better].map((x) => [x.before, x.after, x.today]), [['A', 'B2', 'C by hand'], ['B2', 'C', 'C by hand'], [[], [got.json.url], undefined], ['C by hand', undefined, undefined]]);
  assert.deepEqual((await tool('list_feedback', { since: day(1) })).feedback, []); assert.match((await tool('list_feedback', { since: 'x' })).error, /date/i); assert.equal((await tool('list_feedback', { skip: 3 })).feedback.length, 1);
  await desk({ do: 'trash', id: f.post }); assert.ok((await tool('list_feedback')).feedback.every((x) => x.thrown_out)); await desk({ do: 'purge', ids: [f.post] });
  const left = await tool('list_feedback'); assert.deepEqual([left.feedback.length, left.feedback.every((x) => x.thrown_out && !x.today), left.thrown_out.map((x) => [x.title, x.start])], [4, true, [['Talked about', 'C by hand']]]);

  // Said in a chat: kept first, and the edit answers it. About a post that can't be changed it is a note.
  let g = await tool('create_post', { title: 'From a chat', text: 'One' }); g = await tool('save_feedback', { post: g.post, about: 'text', said: 'Who is talking?' }); assert.deepEqual(g.feedback, [{ about: 'text', said: 'Who is talking?', open: true }]);
  g = await tool('edit_post', { post: g.post, version: g.version, text: 'Two' }); assert.equal(g.feedback[0].open, false); { const [x] = (await tool('list_feedback')).feedback; assert.deepEqual([x.said, x.before, x.after], ['Who is talking?', 'One', 'Two']); }
  for (const [args, why] of [[{ post: g.post, about: 'text', said: ' ' }, /word for word/], [{ post: g.post, about: 'mood', said: 'x' }, /Invalid about/], [{ post: 'ok', about: 'text', said: 'x' }, /approved/], [{ post: 'gone', about: 'picture', said: 'x' }, /deleted/]]) assert.match((await tool('save_feedback', args)).error, why);
  for (const id of ['ok', 'out', 'gone']) assert.equal((await tool('save_feedback', { post: id, about: 'note', said: 'Good one' })).feedback[0].open, false, id);

  // Approved, out or deleted: read only. What Rihards said yes to is what goes out, and nothing here reaches Zernio.
  const was = JSON.stringify(kept().posts.filter((p) => ['ok', 'out', 'gone'].includes(p.id)));
  for (const [id, why] of [['ok', /approved/], ['out', /out already/], ['gone', /deleted/]]) { assert.match((await tool('edit_post', { post: id, version: 3, text: 'Mine' })).error, why); assert.match((await tool('move_post', { post: id, date: day(22) })).error, why); }
  assert.equal(JSON.stringify(kept().posts.filter((p) => ['ok', 'out', 'gone'].includes(p.id))), was); assert.equal(Z.log.length, 0);

  // Disconnecting ends every Claude at once.
  assert.equal((await page({ do: 'check' })).json.connected, true);
  assert.equal((await page({ do: 'disconnect' })).status, 200); assert.equal((await rpc('ping')).status, 401); assert.equal((await page({ do: 'check' })).json.connected, false);
  console.log('connect ok');
} finally { php.kill(); Z.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
