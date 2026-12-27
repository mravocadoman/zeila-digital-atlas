// node tests/import.test.mjs : the one move out of Notion (public/api/_import.php), against stand-ins for Notion and Zernio. Goes when _import.php goes.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeNotion } from './fake-notion.mjs';
import { fakeZernio } from './fake-zernio.mjs';

const POSTS = 'b14ecaef-046f-833f-b2b2-07c21be05c13', IDEAS = 'e01840e2-c2b9-493c-956d-3196d635b7e6', id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const post = (n, props, text) => ({ id: id(n), source: POSTS, props: { 'Day Type': 'Story', 'EN only': true, ...props }, text });
const N = fakeNotion([
  { ...post(1, { Name: 'ED · Tue 29 Dec · My year (YEAR)', Date: '2026-12-29' }, '=== FINAL POST ===\n\nThe old words'), id: '440ecaef-046f-815b-8cd5-f0a8775e3a71' },
  post(2, { Name: 'ED · Mon 4 Jan · At dinner tables (DINNER)', Date: '2027-01-04', 'Topic Angle': 'Check the year' }, '=== IMAGE URL ===\n[https://x.co/a.jpg](https://x.co/a.jpg)\nhttps://x.co/b.jpg\n\n=== FINAL POST ===\n\nCosts \\$70 a day.<br />Line two\n\n=== FIRST COMMENT ===\n\nHi'),
  post(3, { Name: 'B8 · parked · The most expensive order (CAT)', 'EN only': false }, '=== CAROUSEL URL ===\nhttps://x.co/deck.pdf\n\n=== FINAL POST ===\n\nA cat\n\n=== FINAL POST LV ===\n\nKaķis'),
  post(4, { Name: 'Purchase-First', Date: '2026-08-28', 'Content Generated': true, Approved: true }, '=== FINAL POST ===\n\nIt went out'),
  post(5, { Name: 'Gone', Archived: true }, 'x'), { id: id(6), source: POSTS, props: { Name: 'A private note' }, text: 'secret' },
  { id: id(7), source: IDEAS, props: { Idea: 'A flat bot', Status: 'Needs you', Notes: 'Daily digest', Verdict: 'What did you think?', 'Your words': 'I laughed' }, text: '' }, { id: id(8), source: IDEAS, props: { Idea: 'Dull', Status: 'Passed' }, text: '' },
]), NOW = Date.parse('2026-12-25T10:00:00Z'), Z = fakeZernio(undefined, () => new Date(NOW));
const thread = (...t) => ({ platformSpecificData: { threadItems: t.map((content) => ({ content })) } }), draft = (platform, content, more) => ({ status: 'draft', body: { content, mediaItems: [{ type: 'image', url: 'https://x.co/y1.jpg' }, { type: 'image', url: 'https://x.co/y2.jpg' }], isDraft: true, platforms: [{ platform, accountId: 'a', ...more }] } });
Z.posts.set('6b2cfbdd88d28c72653fe0e3', draft('linkedin', 'The newest words')); Z.posts.set('6b2cfbdd890fa6998084efbf', draft('twitter', 'x', thread('One', 'Two'))); Z.posts.set('6b2cfbdd75f8d14ad6f7bdb7', draft('threads', 'x', thread('Eins', 'Zwei')));
await new Promise((r) => N.server.listen(0, r)); await new Promise((r) => Z.server.listen(0, r));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'import-')), port = 9000 + Math.floor(Math.random() * 900), site = 'http://localhost:' + port;
fs.writeFileSync(tmp + '/state.json', JSON.stringify({ in: { [createHash('sha256').update('t').digest('hex')]: Math.floor(Date.now() / 1000) + 600 } }));
const php = spawn('php', ['-S', 'localhost:' + port, '-t', fileURLToPath(new URL('../public', import.meta.url))], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp, RZ_NOTION_URL: `http://localhost:${N.server.address().port}`, RZ_NOTION_TOKEN: 'test-token', RZ_ZERNIO_URL: `http://localhost:${Z.server.address().port}`, RZ_ZERNIO_KEY: 'test-key', RZ_NOW: String(NOW / 1000) } });
const ask = async (b) => { const r = await fetch(site + '/api/posts.php', { method: 'POST', body: JSON.stringify(b), headers: { origin: site, cookie: '__Host-desk=t' } }); return { status: r.status, json: await r.json() }; };

try {
  for (let i = 0; ; i++) { try { await fetch(site + '/robots.txt'); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }
  assert.equal((await ask({ do: 'list' })).json.fresh, true);
  // Half a move is no move: nothing is kept until all of it is here.
  N.state.fail = 503; assert.equal((await ask({ do: 'import' })).status, 503); N.state.fail = 0; Z.state.fail = 500; assert.equal((await ask({ do: 'import' })).status, 503); Z.state.fail = 0; assert.equal((await ask({ do: 'list' })).json.fresh, true);

  // A post made before the move (by Claude, or while it runs) neither blocks it nor gets lost.
  assert.equal((await ask({ do: 'create', set: { title: 'Made before', text: 'Mine' } })).status, 200); assert.equal((await ask({ do: 'list' })).json.fresh, true);
  assert.deepEqual((await ask({ do: 'import' })).json, { moved: 6 });
  const { posts, fresh } = (await ask({ do: 'list' })).json, by = (t) => posts.find((p) => p.title === t && p.account === 'me'); assert.equal(fresh, false); assert.equal(posts.length, 7); assert.ok(by('Made before'));
  const pick = (p, ...k) => k.map((x) => p[x]);
  assert.deepEqual(pick(by('At dinner tables (DINNER)'), 'date', 'text', 'comment', 'media', 'notes', 'approved', 'sent', 'kind'), ['2027-01-04', 'Costs $70 a day.\nLine two', 'Hi', ['https://x.co/a.jpg', 'https://x.co/b.jpg'], 'Check the year', false, false, 'post']);
  assert.deepEqual(pick(by('The most expensive order (CAT)'), 'date', 'media', 'notes'), ['', ['https://x.co/deck.pdf'], 'Parked.']);
  const lv = posts.find((p) => p.account === 'ms'); assert.deepEqual(pick(lv, 'title', 'text', 'networks', 'sent'), ['The most expensive order (CAT)', 'Kaķis', ['facebook', 'instagram', 'linkedin'], false]);
  assert.deepEqual(pick(by('Purchase-First'), 'sent', 'approved', 'text'), [true, false, 'It went out']);
  assert.deepEqual(pick(by('A flat bot'), 'kind', 'notes'), ['idea', 'Daily digest\n\nWhat did you think?\n\nI laughed']);

  // The year post is already in Zernio as three drafts: those are taken over, and approving it schedules them instead of making new ones.
  const y = by('My year (YEAR)'); assert.deepEqual(pick(y, 'text', 'x', 'threads', 'media', 'networks', 'approved'), ['The newest words', ['One', 'Two'], ['Eins', 'Zwei'], ['https://x.co/y1.jpg', 'https://x.co/y2.jpg'], ['linkedin', 'x', 'threads'], false]);
  const ok = await ask({ do: 'approve', id: y.id, rev: y.rev }); assert.equal(ok.status, 200); assert.deepEqual([...Z.posts].map(([k, p]) => [k, p.status]), [['6b2cfbdd88d28c72653fe0e3', 'scheduled'], ['6b2cfbdd890fa6998084efbf', 'scheduled'], ['6b2cfbdd75f8d14ad6f7bdb7', 'scheduled']]);
  assert.equal((await ask({ do: 'import' })).status, 409); // once

  // The first live run (24 Dec) brought the posts without their days: they are replaced, but not what was changed since.
  const old = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')); old.moved = true; for (const p of old.posts) Object.assign(p, { date: '', zernio: {}, approved: false, rev: p.title === 'Purchase-First' ? 2 : 1 }); fs.writeFileSync(tmp + '/posts.json', JSON.stringify(old)); N.state.fail = 0;
  assert.equal((await ask({ do: 'list' })).json.fresh, true); assert.equal((await ask({ do: 'import' })).status, 200); const now = (await ask({ do: 'list' })).json.posts, count = (t) => now.filter((p) => p.title === t).length;
  assert.deepEqual([count('At dinner tables (DINNER)'), count('My year (YEAR)'), count('Made before'), count('Purchase-First'), now.find((p) => p.title === 'At dinner tables (DINNER)').date], [1, 1, 1, 2, '2027-01-04']);
  // One of the three was scheduled by hand in Zernio meanwhile: its real day counts, and the two that will not go out say so. Nothing is sent unasked.
  fs.rmSync(tmp + '/posts.json'); for (const p of Z.posts.values()) { p.status = 'draft'; p.body.isDraft = true; } Object.assign(Z.posts.get('6b2cfbdd88d28c72653fe0e3'), { status: 'scheduled' }); Z.posts.get('6b2cfbdd88d28c72653fe0e3').body.scheduledFor = '2026-12-26T08:30:00Z';
  assert.equal((await ask({ do: 'import' })).status, 200); const calls = Z.log.length; await ask({ do: 'refresh' }); await ask({ do: 'refresh', all: true }); assert.ok(Z.log.slice(calls).every((l) => l.method === 'GET'));
  const half = (await ask({ do: 'list' })).json.posts.find((p) => p.title === 'My year (YEAR)'); assert.deepEqual(pick(half, 'date', 'time', 'approved'), ['2026-12-26', '10:30', true]); assert.equal(half.zernio.linkedin.error, undefined); assert.match(half.zernio.x.error, /will not go out/); assert.match(half.zernio.threads.error, /will not go out/);
  const again = (await ask({ do: 'sync', id: half.id })).json.post; assert.deepEqual([again.zernio.x.status, again.zernio.x.error, again.zernio.threads.status], ['scheduled', undefined, 'scheduled']);
  assert.ok(N.log.every((l) => l.method === 'GET' || l.path.endsWith('/query'))); // Notion is only read
  console.log('import ok');
} finally { php.kill(); N.server.close(); Z.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
