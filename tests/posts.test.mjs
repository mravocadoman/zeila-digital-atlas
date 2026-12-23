// node tests/posts.test.mjs : public/api/posts.php on a real `php -S`, against a stand-in Notion.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeNotion } from './fake-notion.mjs';

const SOURCE = 'b14ecaef-046f-833f-b2b2-07c21be05c13';
const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`, url = (n) => 'https://app.notion.com/p/' + id(n).replaceAll('-', '');
const N = fakeNotion([
  { id: id(1), source: SOURCE, props: { Name: 'B1 · Mon 11 Jan · A post (ONE)', 'Day Type': 'Free Value', Date: '2027-01-11', 'Jev score': 75, Goal: 'Attention', 'Topic Angle': 'Notes' }, text: '=== FINAL POST ===\n\nOld text\n\n=== FIRST COMMENT ===\n\nHi' },
  { id: id(2), source: SOURCE, props: { Name: 'Sent', 'Day Type': 'Free Value', Date: '2026-11-04', 'Content Generated': true }, text: '' },
  { id: id(3), source: SOURCE, props: { Name: 'Gone', 'Day Type': 'Free Value', Archived: true }, text: '' },
  { id: id(4), source: SOURCE, props: { Name: 'A private note, not a post' }, text: 'secret' },
  { id: id(5), source: 'another-source', props: { Name: 'Another database', 'Day Type': 'Free Value' }, text: 'secret' },
  ...Array.from({ length: 120 }, (_, i) => ({ id: id(100 + i), source: SOURCE, props: { Name: 'Later ' + i, 'Day Type': 'Lead Magnet', Date: '2027-02-01' }, text: '' })),
]);
await new Promise((r) => N.server.listen(0, r));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-api-')), port = 9000 + Math.floor(Math.random() * 900), site = 'http://localhost:' + port;
const token = randomBytes(32).toString('hex'), old = randomBytes(32).toString('hex'), sha = (t) => createHash('sha256').update(t).digest('hex');
fs.writeFileSync(tmp + '/state.json', JSON.stringify({ in: { [sha(token)]: Math.floor(Date.now() / 1000) + 60, [sha(old)]: 1000 } }));
const run = (p, env) => spawn('php', ['-S', 'localhost:' + p, '-t', fileURLToPath(new URL('../public', import.meta.url))], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp, RZ_NOTION_URL: `http://localhost:${N.server.address().port}`, ...env } });
const php = run(port, { RZ_NOTION_TOKEN: 'test-token' }), wrong = run(port + 100, { RZ_NOTION_TOKEN: 'revoked' }), none = run(port + 200, { RZ_NOTION_TOKEN: '' });
const req = async (b, h = {}, at = site) => { const r = await fetch(at + '/api/posts.php', { method: 'POST', body: JSON.stringify(b), headers: { origin: at, cookie: '__Host-desk=' + token, ...h } }); return { status: r.status, json: await r.json() }; };

try {
  for (const at of [site, 'http://localhost:' + (port + 100), 'http://localhost:' + (port + 200)]) for (let i = 0; ; i++) { try { await fetch(at + '/robots.txt'); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }

  // Locked: no cookie, a guessed one, an expired one, another site. Notion is never asked.
  for (const cookie of ['', '__Host-desk=', '__Host-desk=' + '0'.repeat(64), '__Host-desk=' + old]) for (const b of [{ do: 'list' }, { do: 'page', url: url(1) }, { do: 'props', url: url(1), props: { Approved: '__YES__' } }]) assert.deepEqual([(await req(b, { cookie })).status, (await req(b, { cookie })).json.error], [401, 'signed_out']);
  assert.equal((await req({ do: 'list' }, { origin: 'https://evil.com' })).status, 403);
  assert.equal(N.log.length, 0);

  // The queue: only calendar rows that have not gone out, across Notion's pages of 100, in the shape core.js reads.
  const list = (await req({ do: 'list' })).json.rows;
  assert.equal(list.length, 121);
  assert.deepEqual(list[0], { url: url(1), Name: 'B1 · Mon 11 Jan · A post (ONE)', 'date:Date:start': '2027-01-11', 'Day Type': 'Free Value', Approved: false, 'Post Ready': false, 'Content Generated': false, 'LV Posted': false, 'EN only': false, Archived: false, 'Jev score': 75, 'Jev notes': '', 'Topic Angle': 'Notes', Goal: 'Attention', Format: '', 'Hook type': '', CTA: '' });

  // A page: calendar rows only. The database also holds private notes, and the token may reach other databases.
  assert.match((await req({ do: 'page', url: url(1) })).json.text, /Old text/);
  for (const n of [4, 5, 99]) for (const b of [{ do: 'page' }, { do: 'props', props: { Archived: '__YES__' } }, { do: 'text', updates: [{ old_str: 'secret', new_str: 'x' }] }]) assert.deepEqual((await req({ ...b, url: url(n) })), { status: 404, json: { error: 'not_found' } });
  assert.equal(N.rows[3].props.Archived, undefined); assert.equal(N.rows[3].text, 'secret');

  // Properties: the five Post Desk writes, nothing else, and the answer is what Notion saved.
  const saved = await req({ do: 'props', url: url(1), props: { Approved: '__YES__', 'date:Date:start': '2027-01-12', 'date:Date:is_datetime': 0, Name: 'B1 · Tue 12 Jan · A post (ONE)' } });
  assert.deepEqual([saved.status, saved.json.row.Approved, saved.json.row['date:Date:start'], saved.json.row.Name], [200, true, '2027-01-12', 'B1 · Tue 12 Jan · A post (ONE)']);
  const before = N.log.length;
  for (const props of [{}, { 'Content Generated': '__YES__' }, { Approved: 'yes' }, { 'date:Date:start': '2027-02-30' }, { 'date:Date:start': 'soon' }, { Name: ' ' }, { Name: ['x'] }, 'x', null]) assert.equal((await req({ do: 'props', url: url(1), props })).status, 400, JSON.stringify(props));
  assert.equal(N.log.length, before);

  // Text: replaced only where it still matches; changed meanwhile is a 409, half matched carries the warning.
  const t = await req({ do: 'text', url: url(1), updates: [{ old_str: 'Old text', new_str: 'New text' }] });
  assert.equal(t.status, 200); assert.match(t.json.text, /New text/); assert.equal(t.json.partial, false);
  assert.deepEqual(await req({ do: 'text', url: url(1), updates: [{ old_str: 'Old text', new_str: 'Mine' }] }), { status: 409, json: { error: 'changed' } });
  assert.equal((await req({ do: 'text', url: url(1), updates: [{ old_str: 'New text', new_str: 'Newer' }, { old_str: 'nope', new_str: 'x' }] })).json.partial, true);
  for (const updates of [[], 'x', [{ old_str: '', new_str: 'x' }], [{ old_str: 'x' }], Array(9).fill({ old_str: 'a', new_str: 'b' })]) assert.equal((await req({ do: 'text', url: url(1), updates })).status, 400);
  assert.equal((await req({ do: 'delete', url: url(1) })).status, 400); assert.equal((await req({ do: 'page', url: 'x' })).status, 400);

  // Notion down, a revoked token, no token yet: three different answers, and never the token.
  N.state.fail = 503; assert.deepEqual(await req({ do: 'list' }), { status: 503, json: { error: 'busy' } }); N.state.fail = 0;
  for (const p of [port + 100, port + 200]) assert.deepEqual(await req({ do: 'list' }, {}, 'http://localhost:' + p), { status: 503, json: { error: 'not_connected' } });
  console.log('posts ok');
} finally { for (const p of [php, wrong, none]) p.kill(); N.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
