// node tests/desk.test.mjs : the sign-in, the Mac's upload and the queue of public/api/desk.php, on a real `php -S`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-api-')), mail = tmp + '/mail', port = 8000 + Math.floor(Math.random() * 1000), site = 'http://localhost:' + port;
const mac = generateKeyPairSync('ec', { namedCurve: 'P-256' }), thief = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const php = spawn('php', ['-S', 'localhost:' + port, '-t', new URL('../public', import.meta.url).pathname.replaceAll('%20', ' ')], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp + '/store', RZ_MAIL_LOG: mail, DESK_PUBLIC_KEY: mac.publicKey.export({ type: 'spki', format: 'pem' }) } });
const req = async (body, headers) => { const r = await fetch(site + '/api/desk.php', { method: 'POST', body, headers }); return { status: r.status, cookie: r.headers.get('set-cookie') || '', json: await r.json() }; };
let cookie = '';
const page = (b, h = {}) => req(JSON.stringify(b), { origin: site, cookie, ...h });
let clock = Date.now();
const upload = (d = {}, key = mac.privateKey) => { const body = JSON.stringify({ at: ++clock, ack: [], data: { waiting: ['Jā?'], empty: {} }, ...d }); return req(body, { 'x-desk-sig': sign('sha256', Buffer.from(body), key).toString('base64') }); };
const mails = () => (fs.existsSync(mail) ? fs.readFileSync(mail, 'utf8') : ''), code = () => mails().match(/(\d{4} \d{4})/g).at(-1);

try {
  for (let i = 0; ; i++) { try { await fetch(site); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }

  // Locked: nothing without a sign-in, a wrong origin, or a guessed cookie.
  for (const b of [{ do: 'data' }, { do: 'note', text: 'x' }, { do: 'hide', key: 'ask:1', days: 1 }, { do: 'logout' }, {}]) assert.equal((await page(b)).status, 401);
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
} finally { php.kill(); fs.rmSync(tmp, { recursive: true, force: true }); }
