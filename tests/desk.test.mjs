// node tests/desk.test.mjs : the sign-in, the Mac's upload and the queue of public/api/desk.php, on a real `php -S`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-api-')), mail = tmp + '/mail', port = 8000 + Math.floor(Math.random() * 1000), site = 'http://localhost:' + port;
const mac = generateKeyPairSync('ec', { namedCurve: 'P-256' }), thief = generateKeyPairSync('ec', { namedCurve: 'P-256' });
// The two other servers it talks to: the stores' staff login, and the tool that turns a signed request into a sign-in link.
const seen = []; let broken = 0;
const staff = { 'rihards@marketingaskola.lv': ' ļoti gara parole ', 'editor@example.com': 'editors own' };
const others = http.createServer(async (q, r) => {
  let raw = ''; for await (const c of q) raw += c;
  const b = JSON.parse(raw), say = (status, j) => { r.writeHead(status, { 'content-type': 'application/json' }); r.end(JSON.stringify(j)); };
  if (broken) return say(broken, { msg: 'secret detail' });
  if (q.url === '/auth/v1/token?grant_type=password') return staff[b.email] === b.password ? say(200, { access_token: 'x', user: { email: b.email } }) : say(400, { error_code: 'invalid_credentials' });
  if (b.app === 'reset' && !staff[b.email]) return say(403, { error: 'not_team_member' }); // staff-pass: a recovery link for staff only
  seen.push({ url: q.url, raw, b, sig: q.headers['x-pass-sig'], apikey: q.headers.apikey }); say(200, { token_hash: 'hash-' + seen.length, extra: 'not for the page' });
}).listen(0);
const php = spawn('php', ['-S', 'localhost:' + port, '-t', new URL('../public', import.meta.url).pathname.replaceAll('%20', ' ')], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp + '/store', DESK_OTHERS: 'http://localhost:' + others.address().port, RZ_MAIL_LOG: mail, DESK_PUBLIC_KEY: mac.publicKey.export({ type: 'spki', format: 'pem' }) } });
const req = async (body, headers) => { const r = await fetch(site + '/api/desk.php', { method: 'POST', body, headers }); return { status: r.status, cookie: r.headers.get('set-cookie') || '', json: await r.json() }; };
let cookie = '';
const page = (b, h = {}) => req(JSON.stringify(b), { origin: site, cookie, ...h });
let clock = Date.now();
const upload = (d = {}, key = mac.privateKey) => { const body = JSON.stringify({ at: ++clock, ack: [], data: { waiting: ['Jā?'], empty: {} }, ...d }); return req(body, { 'x-desk-sig': sign('sha256', Buffer.from(body), key).toString('base64') }); };
const mails = () => (fs.existsSync(mail) ? fs.readFileSync(mail, 'utf8') : ''), code = () => mails().match(/(\d{4} \d{4})/g).at(-1);

try {
  for (let i = 0; ; i++) { try { await fetch(site); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }

  // Locked: nothing without a sign-in, a wrong origin, or a guessed cookie.
  for (const b of [{ do: 'data' }, { do: 'note', text: 'x' }, { do: 'hide', key: 'ask:1', days: 1 }, { do: 'logout' }, { do: 'me' }, {}]) assert.equal((await page(b)).status, 401);
  assert.equal((await page({ do: 'data' }, { cookie: '__Host-desk=' + '0'.repeat(64) })).status, 401);
  assert.equal((await page({ do: 'code' }, { origin: 'https://evil.com' })).status, 403);
  assert.equal((await req('{"do":"data"}', {})).status, 403);
  assert.equal((await page({ do: 'login', code: '' })).status, 401); // no code was ever asked for

  // Only the owner's address gets a mail, and the answer does not say so.
  assert.deepEqual([(await page({ do: 'code', email: 'someone@example.com' })).status, mails()], [200, '']);
  const owner = fs.readFileSync(new URL('../public/api/desk.php', import.meta.url), 'utf8').match(/DESK_EMAIL = '(.+?)'/)[1];
  assert.equal((await page({ do: 'code', email: ' ' + owner.toUpperCase() })).status, 200);
  assert.match(mails(), new RegExp(`^To: ${owner}\n`)); // the code goes to that address, not to the one the forms use
  const old = code();
  for (let i = 0; i < 5; i++) assert.equal((await page({ do: 'login', code: '0000000' })).status, 401);
  assert.equal((await page({ do: 'login', code: old })).status, 401); // five wrong tries burn the right code too
  await page({ do: 'code', email: owner });
  const ok = await page({ do: 'login', code: code() });
  assert.equal(ok.status, 200); assert.match(ok.cookie, /^__Host-desk=[0-9a-f]{64};.*secure; HttpOnly; SameSite=Strict/i);
  assert.equal((await page({ do: 'login', code: code() })).status, 401); // a code works once
  cookie = ok.cookie.split(';')[0];
  assert.deepEqual((await page({ do: 'data' })).json, { queue: [], mac: null });

  // The password of the stores' staff login works too, exactly as typed, and nothing of it is kept here.
  for (const b of [{ email: owner, password: 'wrong' }, { email: owner, password: staff[owner].trim() }, { email: owner }, { email: [owner], password: {} }]) assert.equal((await page({ do: 'password', ...b })).status, 401);
  const again = await page({ do: 'password', email: ' ' + owner.toUpperCase(), password: staff[owner] }, { cookie: '' });
  assert.equal(again.status, 200); assert.match(again.cookie, /^__Host-desk=[0-9a-f]{64};.*secure; HttpOnly; SameSite=Strict/i);
  assert.equal(fs.readFileSync(tmp + '/store/state.json', 'utf8').includes('gara'), false);
  for (const [answer, status] of [[429, 429], [500, 502], [200, 502]]) { broken = answer; const r = await page({ do: 'password', email: owner, password: staff[owner] }); assert.equal(r.status, status); assert.equal(JSON.stringify(r.json).includes('secret'), false); }
  broken = 0;

  // Someone else on the staff gets the video tool and nothing more.
  const editor = { cookie: (await page({ do: 'password', email: 'editor@example.com', password: 'editors own' }, { cookie: '' })).cookie.split(';')[0] };
  assert.deepEqual([(await page({ do: 'me' })).json, (await page({ do: 'me' }, editor)).json], [{ owner: true }, { owner: false }]);
  for (const b of [{ do: 'data' }, { do: 'note', text: 'x' }, { do: 'hide', key: 'ask:1', days: 1 }, { do: 'pass', app: 'invoices' }]) assert.equal((await page(b, editor)).status, 401);
  assert.equal(JSON.parse(fs.readFileSync(tmp + '/store/state.json', 'utf8')).in[createHash('sha256').update(editor.cookie.split('=')[1]).digest('hex')], undefined); // posts.php opens for everyone in `in`

  // A pass: signed here, spent there, and it names who is asking.
  const { key } = (await page({ do: 'key' }, { cookie: '' })).json, signed = ({ raw, sig }) => verify('sha256', Buffer.from(raw), key, Buffer.from(sig, 'base64'));
  assert.deepEqual((await page({ do: 'pass', app: 'video' }, editor)).json, { token_hash: 'hash-1' });
  assert.deepEqual((await page({ do: 'pass', app: 'invoices' })).json, { token_hash: 'hash-2' });
  assert.deepEqual(seen.map(({ url, b }) => [url, b.app, b.email, Math.abs(Date.now() - b.at) < 9000]), [['/functions/v1/staff-pass', 'video', 'editor@example.com', true], ['/api/public/staff-pass', 'invoices', owner, true]]);
  assert.deepEqual(seen.map((s) => !!s.apikey), [true, false]); // the stores' gateway gets its public key; Invoices does not
  assert.deepEqual(seen.map(signed), [true, true]); assert.equal(signed({ ...seen[0], raw: seen[1].raw }), false);
  assert.equal(key, (await page({ do: 'key' })).json.key); assert.match(key, /^-----BEGIN PUBLIC KEY/);
  assert.equal(fs.statSync(tmp + '/store/pass.pem').mode & 0o077, 0);
  for (const app of ['posts', '__proto__', '', undefined, ['video']]) assert.equal((await page({ do: 'pass', app })).status, 400);
  assert.equal((await page({ do: 'pass', app: 'video' }, { cookie: '' })).status, 401);
  broken = 500; assert.equal((await page({ do: 'pass', app: 'video' })).status, 502); broken = 0;

  // Forgot password: anyone may ask, the answer never says who is staff, and only staff get a mail, from this site, with a link to this site.
  const before = mails(), asked = seen.length, newMail = () => mails().slice(before.length);
  for (const email of ['', 'no-at-sign', ['editor@example.com']]) assert.equal((await page({ do: 'forgot', email }, { cookie: '' })).status, 400);
  assert.deepEqual([(await page({ do: 'forgot', email: 'stranger@example.com' }, { cookie: '' })).json, newMail()], [{ ok: true }, '']);
  assert.deepEqual((await page({ do: 'forgot', email: ' Editor@Example.com ' }, { cookie: '' })).json, { ok: true });
  assert.deepEqual(seen.slice(asked).map(({ url, b }) => [url, b.app, b.email]), [['/functions/v1/staff-pass', 'reset', 'editor@example.com']]);
  assert.deepEqual(seen.slice(asked).map(signed), [true]); assert.ok(seen.at(-1).apikey);
  assert.match(newMail(), /^To: editor@example\.com\nSubject: Choose a new password/);
  assert.match(newMail(), new RegExp(`https://rihardszeila\\.com/tools/password\\?token_hash=hash-${seen.length}`));
  for (let i = 0; i < 2; i++) assert.equal((await page({ do: 'forgot', email: 'editor@example.com' }, { cookie: '' })).status, 200);
  assert.equal((await page({ do: 'forgot', email: 'editor@example.com' }, { cookie: '' })).status, 429); // 3 an hour per address
  for (let i = 0; i < 6; i++) await page({ do: 'forgot', email: `s${i}@example.com` }, { cookie: '' });
  assert.equal((await page({ do: 'forgot', email: 'another@example.com' }, { cookie: '' })).status, 429); // 10 an hour per visitor
  const s = JSON.parse(fs.readFileSync(tmp + '/store/state.json', 'utf8')); assert.equal(JSON.stringify(s.forgot).includes('example'), false); s.forgot = {}; fs.writeFileSync(tmp + '/store/state.json', JSON.stringify(s));

  // A device that is used stays signed in: once a day its 90 days start again. An old one drops out.
  assert.equal((await page({ do: 'me' })).cookie, '');
  const age = (days) => { const f = tmp + '/store/state.json', s = JSON.parse(fs.readFileSync(f)); for (const k in s.in) s.in[k] = Math.floor(Date.now() / 1000) + days * 86400; for (const k in s.staff) s.staff[k].until = Math.floor(Date.now() / 1000) + days * 86400; fs.writeFileSync(f, JSON.stringify(s)); };
  age(5);
  for (const h of [{}, editor]) { const r = await page({ do: 'me' }, h); assert.equal(r.cookie.split(';')[0], h.cookie ?? cookie); assert.match(r.cookie, /Max-Age=7776000/); assert.equal((await page({ do: 'me' }, h)).cookie, ''); }
  const second = { cookie: (await page({ do: 'password', email: owner, password: staff[owner] }, { cookie: '' })).cookie.split(';')[0] };
  assert.equal((await page({ do: 'logout', here: true }, second)).status, 200); assert.deepEqual([(await page({ do: 'me' }, second)).status, (await page({ do: 'me' })).status], [401, 200]);
  assert.equal((await page({ do: 'logout' }, editor)).status, 200); // only himself
  assert.deepEqual([(await page({ do: 'me' }, editor)).status, (await page({ do: 'me' })).status], [401, 200]);

  // The Mac: only its own key, only fresh, never the same upload twice.
  assert.equal((await upload({}, thief.privateKey)).status, 403);
  assert.equal((await upload({ at: Date.now() - 36e5 })).status, 409);
  const at = clock = Date.now(); assert.deepEqual((await upload({ at })).json, { queue: [] });
  assert.equal((await upload({ at })).status, 409);
  assert.deepEqual((await page({ do: 'data' })).json.mac, { at, ack: [], data: { waiting: ['Jā?'], empty: {} } });

  // What he does online reaches the Mac, and leaves the queue once the Mac confirms it.
  assert.equal((await page({ do: 'note', text: ' Zvanīt drukātājam ' })).status, 200);
  assert.equal((await page({ do: 'hide', key: ['ask:1', 'gone:local_a'], days: -1 })).status, 200);
  for (const b of [{ do: 'note', text: ' ' }, { do: 'hide', key: '__proto__', days: 1 }, { do: 'hide', key: ['ask:1', {}], days: 1 }, { do: 'hide', key: 'ask:1', days: 999 }, { do: 'hide', key: [], days: 1 }, { do: 'open', id: 'x' }]) assert.equal((await page(b)).status, 400);
  const { queue } = (await upload()).json;
  assert.deepEqual(queue.map(({ id, at, ...a }) => a), [{ do: 'note', text: 'Zvanīt drukātājam' }, { do: 'hide', key: ['ask:1', 'gone:local_a'], days: -1 }]);
  assert.deepEqual((await upload({ ack: [queue[0].id] })).json.queue.map((a) => a.do), ['hide']);
  assert.equal((await page({ do: 'data' })).json.queue.length, 1);

  // Five codes an hour, then a clear answer. Signing out ends every device.
  for (let i = 0; i < 3; i++) assert.equal((await page({ do: 'code', email: owner })).status, 200);
  assert.equal((await page({ do: 'code', email: owner })).status, 429);
  assert.equal((await page({ do: 'logout' })).status, 200); assert.equal((await page({ do: 'data' })).status, 401);
  assert.equal(fs.statSync(tmp + '/store/state.json').mode & 0o077, 0); // nobody else on the server can read it
  console.log('desk ok');
} finally { php.kill(); others.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
