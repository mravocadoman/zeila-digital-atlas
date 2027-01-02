// node tests/posts.test.mjs : public/api/posts.php on a real `php -S`: the posts it keeps, and what it sends to a stand-in Zernio.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeZernio } from './fake-zernio.mjs';

const Z = fakeZernio(); await new Promise((r) => Z.server.listen(0, r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-api-')), port = 9000 + Math.floor(Math.random() * 900), site = 'http://localhost:' + port;
const token = randomBytes(32).toString('hex'), old = randomBytes(32).toString('hex'), staff = randomBytes(32).toString('hex'), sha = (t) => createHash('sha256').update(t).digest('hex'), now = Math.floor(Date.now() / 1000);
fs.writeFileSync(tmp + '/state.json', JSON.stringify({ in: { [sha(token)]: now + 1e7, [sha(old)]: 1000 }, staff: { [sha(staff)]: { until: now + 1e7, email: 'a@b.c' } } }));
const run = (p, env) => spawn('php', ['-d', 'upload_max_filesize=30M', '-d', 'post_max_size=32M', '-S', 'localhost:' + p, '-t', fileURLToPath(new URL('../public', import.meta.url))], { stdio: 'ignore', env: { ...process.env, DESK_STORE: tmp, RZ_ZERNIO_URL: `http://localhost:${Z.server.address().port}`, ...env } });
const later = 'http://localhost:' + (port + 100), keyless = 'http://localhost:' + (port + 200);
const servers = [run(port, { RZ_ZERNIO_KEY: 'test-key' }), run(port + 100, { RZ_ZERNIO_KEY: 'test-key', RZ_NOW: String(now + 30 * 86400) }), run(port + 200, { RZ_ZERNIO_KEY: '' })];

const ask = async (b, h = {}, at = site) => { const r = await fetch(at + '/api/posts.php', { method: 'POST', body: b instanceof FormData ? b : JSON.stringify(b), headers: { origin: at, cookie: '__Host-desk=' + token, ...h } }); return { status: r.status, json: await r.json() }; };
const ok = async (b, at) => { const r = await ask(b, {}, at); assert.equal(r.status, 200, JSON.stringify([b, r.json])); return r.json.post ?? r.json; };
const no = async (b, status, error, at) => { const r = await ask(b, {}, at); assert.deepEqual([r.status, r.json.error], [status, error], JSON.stringify(b)); return r.json; };
const day = (n) => new Date((now + n * 86400) * 1000).toISOString().slice(0, 10);
const list = async (at) => (await ok({ do: 'list' }, at)).posts, get = async (id, at) => (await list(at)).find((p) => p.id === id);
const inZernio = () => [...Z.posts.values()].map((p) => p.body.platforms[0].platform + ' ' + p.status).sort();

try {
  for (const at of [site, later, keyless]) for (let i = 0; ; i++) { try { await fetch(at + '/robots.txt'); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }

  // Locked: no sign-in, a guessed one, an expired one, staff, another site.
  for (const cookie of ['', '__Host-desk=', '__Host-desk=' + '0'.repeat(64), '__Host-desk=' + old, '__Host-desk=' + staff]) for (const b of [{ do: 'list' }, { do: 'create', set: { text: 'x' } }]) assert.deepEqual(await ask(b, { cookie }), { status: 401, json: { error: 'signed_out' } });
  assert.equal((await ask({ do: 'list' }, { origin: 'https://evil.com' })).status, 403); assert.equal((await fetch(site + '/api/posts.php')).status, 405);
  assert.ok(!fs.existsSync(tmp + '/posts.json')); { const { answer, ...r } = await ok({ do: 'list' }); assert.deepEqual(r, { posts: [], ready: true, fresh: true }); assert.ok(answer.dm && answer.linkedin); }

  // Writing: a new post, changed a piece at a time. What was not sent stays as it was.
  const text = 'It costs $80 & more_or_less.\nĶīlis 🎸\n\n- one\n- two', a = await ok({ do: 'create', set: { title: 'First', text, date: day(5) } });
  assert.deepEqual([a.title, a.text, a.date, a.time, a.account, a.networks, a.kind, a.approved, a.rev], ['First', text, day(5), '09:00', 'me', ['linkedin', 'facebook', 'x', 'threads'], 'post', false, 1]);
  const a2 = await ok({ do: 'save', id: a.id, rev: 1, set: { text: 'New words' } }); assert.deepEqual([a2.text, a2.title, a2.rev], ['New words', 'First', 2]);
  assert.equal((await ok({ do: 'save', id: a.id, rev: 2, set: { text: 'New words' } })).rev, 2); // nothing changed
  // Two open windows, or Claude in between: the second save is refused and gets the newer post, nothing is overwritten.
  const clash = await no({ do: 'save', id: a.id, rev: 1, set: { text: 'Old window' } }, 409, 'changed'); assert.equal(clash.post.text, 'New words');
  for (const [k, v] of [['title', 5], ['text', 'x'.repeat(20001)], ['date', '2027-02-30'], ['date', 'soon'], ['time', '9'], ['time', '24:00'], ['account', 'you'], ['networks', ['tiktok']], ['networks', 'x'], ['x', ['a', 5]], ['x', 'a'], ['media', ['http://x.co/a.jpg']], ['media', ['javascript:alert(1)']], ['kind', 'z'], ['approved', true], ['zernio', {}], ['trashed', 1], ['id', 'x']]) { await no({ do: 'save', id: a.id, rev: 2, set: { [k]: v } }, 400, 'Invalid ' + k); await no({ do: 'create', set: { [k]: v } }, 400, 'Invalid ' + k); }
  await no({ do: 'save', id: 'nope', rev: 1, set: { text: 'x' } }, 404, 'not_found'); await no({ do: 'nope' }, 400, 'Invalid action');
  assert.equal((await ask('x')).status, 400); assert.equal((await ok({ do: 'save', id: a.id, rev: 2, set: { date: '' } })).date, '');
  assert.equal(Z.log.length, 0); // a draft never leaves the desk

  // The threads for X and Threads: split from the text until they are written on their own.
  const long = Array.from({ length: 6 }, (_, i) => `Paragraph ${i + 1} costs $3.50 a day, says it in two sentences. ` + 'And it keeps going for a while so that it fills some room in the thread. '.repeat(2).trim()).join('\n\n');
  const t = await ok({ do: 'create', set: { title: 'Thread', text: long + '\n\n- Rihards', date: day(6) } });
  assert.ok(t.auto.x.length >= 5 && t.auto.x.every((p, i) => p.startsWith(`${i + 1}/ `) && [...p].length <= 280)); assert.ok(t.auto.threads.length < t.auto.x.length);
  assert.equal(t.auto.x.map((p) => p.replace(/^\d+\/ /, '')).join('\n\n'), long);
  const one = 'A single paragraph. '.repeat(40).trim(), s1 = await ok({ do: 'create', set: { text: one } }); assert.equal(s1.auto.x.map((p) => p.replace(/^\d+\/ /, '')).join(' '), one);
  assert.deepEqual((await ok({ do: 'create', set: { text: 'Short.' } })).auto, { x: ['Short.'], threads: ['Short.'] });

  // Versions for X and Threads remember which text they were made from, so a later edit of the text shows.
  const md5 = (t) => createHash('md5').update(t).digest('hex'), r1 = await ok({ do: 'create', set: { text: 'One' } }), change = (p, set) => ok({ do: 'save', id: p.id, rev: p.rev, set });
  assert.deepEqual([r1.adapted, r1.hash], ['', md5('One')]);
  const r2 = await change(r1, { x: ['One on X'] }); assert.equal(r2.adapted, md5('One'));
  const short = await ok({ do: 'create', set: { text: 'Short', networks: ['x'], notes: `X OF ${r1.id}: list` } }); assert.equal(short.adapted, md5('One'));
  const r3 = await change(r2, { text: 'Two' }); assert.deepEqual([r3.adapted, r3.hash], [md5('One'), md5('Two')]);
  const r4 = await change(r3, { x: ['A typo fixed by hand'] }); assert.equal(r4.adapted, md5('One')); assert.equal((await change(short, { text: 'Shorter' })).adapted, md5('One')); // still made from the old text
  assert.equal((await change(r4, { x: [] })).adapted, '');
  for (const p of [r1, short]) await ok({ do: 'trash', id: p.id });

  // Order: dates move between posts, the ones without a date keep the order given.
  const b = await ok({ do: 'create', set: { title: 'B', text: 'b' } }), c = await ok({ do: 'create', set: { title: 'C', text: 'c' } });
  const o = await ok({ do: 'order', order: [c.id, b.id], dates: { [t.id]: { date: day(7), time: '10:30' } } });
  assert.deepEqual(o.posts.map((p) => [p.id, p.date, p.time, p.rev]), [[t.id, day(7), '10:30', 2]]);
  const at = (await list()).map((p) => p.id); assert.ok(at.indexOf(c.id) < at.indexOf(b.id));
  await no({ do: 'order', order: [], dates: { [t.id]: { date: 'soon', time: '10:30' } } }, 400, 'Invalid date'); await no({ do: 'order', order: ['nope'], dates: {} }, 404, 'not_found');

  // Approve: one post per network in Zernio, at Riga's time, with what each network takes.
  const pics = Array.from({ length: 6 }, (_, i) => `https://x.co/${i}.jpg`);
  let p = await ok({ do: 'create', set: { title: 'Out', text: 'Hello there', x: ['1/ one', '2/ two'], comment: 'First!', media: pics, date: day(5), time: '08:15' } });
  await no({ do: 'approve', id: p.id, rev: 9 }, 409, 'changed'); // he says yes to what he saw
  p = await ok({ do: 'approve', id: p.id, rev: p.rev });
  assert.ok(p.approved); assert.deepEqual(Object.entries(p.zernio).map(([k, z]) => [k, z.status, z.error ?? '']), [['linkedin', 'scheduled', ''], ['facebook', 'scheduled', ''], ['x', 'scheduled', ''], ['threads', 'scheduled', '']]);
  const sent = Object.fromEntries(Z.log.map((l) => [l.body.platforms[0].platform, l.body])), li = sent.linkedin;
  assert.equal(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Riga', dateStyle: 'short', timeStyle: 'short' }).format(new Date(li.scheduledFor)), day(5) + ' 08:15');
  assert.deepEqual([li.content, li.isDraft, li.timezone, li.mediaItems.length, li.platforms[0].accountId, li.platforms[0].platformSpecificData], ['Hello there', false, 'Europe/Riga', 6, '69b3aa4df7920cff86be895f', { firstComment: 'First!' }]);
  assert.deepEqual(sent.twitter.platforms[0].platformSpecificData.threadItems.map((i) => [i.content, i.mediaItems?.length ?? 0]), [['1/ one', 4], ['2/ two', 0]]);
  assert.deepEqual([sent.threads.content, sent.threads.platforms[0].platformSpecificData ?? null, sent.threads.mediaItems[0]], ['Hello there', null, { type: 'image', url: pics[0] }]);
  assert.equal(new Set(Z.log.map((l) => l.key)).size, 4);

  // Changing an approved post changes it in Zernio, and only where it differs.
  let calls = Z.log.length; p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { x: ['1/ uno', '2/ two'] } });
  assert.deepEqual(Z.log.slice(calls).map((l) => [l.method, l.body.platforms[0].platform]), [['PUT', 'twitter']]);
  calls = Z.log.length; p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { notes: 'mine', title: 'Out now' } }); assert.equal(Z.log.length, calls);
  p = (await ok({ do: 'order', order: [], dates: { [p.id]: { date: day(8), time: '09:00' } } })).posts[0]; assert.equal(Z.log.length, calls + 4);
  assert.ok([...Z.posts.values()].every((z) => z.body.scheduledFor.startsWith(day(8))));
  p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { networks: ['linkedin', 'x'] } }); assert.deepEqual(inZernio(), ['linkedin scheduled', 'twitter scheduled']);
  for (const set of [{ date: day(-1) }, { date: '' }]) await no({ do: 'save', id: p.id, rev: p.rev, set }, 409, 'past');
  await no({ do: 'order', order: [], dates: { [p.id]: { date: day(-1), time: '09:00' } } }, 409, 'past'); await no({ do: 'save', id: p.id, rev: p.rev, set: { kind: 'idea' } }, 409, 'approved'); await no({ do: 'save', id: p.id, rev: p.rev, set: { account: 'ms' } }, 409, 'approved');

  // Zernio is down: the words are safe here, the post says so, and "try again" finishes it.
  Z.state.fail = 503; p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { text: 'Hello again' } }); assert.equal(p.text, 'Hello again'); assert.match(p.zernio.linkedin.error, /did not answer/); assert.equal(p.zernio.x.error, undefined);
  await no({ do: 'takeback', id: p.id }, 502, 'still_scheduled'); await no({ do: 'trash', id: p.id }, 502, 'still_scheduled'); assert.ok((await get(p.id)).approved && !(await get(p.id)).trashed);
  Z.state.fail = 0; p = await ok({ do: 'sync', id: p.id }); assert.equal(p.zernio.linkedin.error, undefined); assert.equal([...Z.posts.values()].find((z) => z.body.platforms[0].platform === 'linkedin').body.content, 'Hello again');

  // Take back, then approve again: gone from Zernio, then there once, not a copy of the deleted one.
  p = await ok({ do: 'takeback', id: p.id }); assert.equal(p.approved, false); assert.deepEqual(inZernio(), []);
  p = await ok({ do: 'approve', id: p.id, rev: p.rev }); assert.deepEqual(inZernio(), ['linkedin scheduled', 'twitter scheduled']);
  // Delete takes it out of Zernio too; it can come back, unapproved.
  p = await ok({ do: 'trash', id: p.id }); assert.ok(p.trashed && !p.approved); assert.deepEqual(inZernio(), []); await no({ do: 'save', id: p.id, rev: p.rev, set: { text: 'x' } }, 409, 'trashed'); await no({ do: 'approve', id: p.id, rev: p.rev }, 409, 'trashed');
  p = await ok({ do: 'restore', id: p.id }); assert.ok(!p.trashed && !p.approved); assert.equal(p.text, 'Hello again');

  // The answer got lost on the way: the post is there once, however often it is sent, and with the newest words.
  p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { networks: ['linkedin'] } }); Z.state.lose = true;
  p = await ok({ do: 'approve', id: p.id, rev: p.rev }); assert.match(p.zernio.linkedin.error, /did not answer/); assert.equal(Z.posts.size, 1);
  p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { text: 'Newest words' } }); assert.equal(p.zernio.linkedin.error, undefined); assert.equal(Z.posts.size, 1); assert.equal([...Z.posts.values()][0].body.content, 'Newest words');
  p = await ok({ do: 'takeback', id: p.id }); assert.equal(Z.posts.size, 0);
  Z.state.lose = true; p = await ok({ do: 'approve', id: p.id, rev: p.rev }); assert.equal(Z.posts.size, 1); p = await ok({ do: 'takeback', id: p.id }); assert.equal(Z.posts.size, 0); // lost, then taken back
  // Zernio says no: its own words, and the next try is a new one.
  Z.state.reject = 'Image too small'; p = await ok({ do: 'approve', id: p.id, rev: p.rev }); assert.match(p.zernio.linkedin.error, /Image too small/); Z.state.reject = '';
  p = await ok({ do: 'sync', id: p.id }); assert.equal(p.zernio.linkedin.error, undefined); assert.equal(Z.posts.size, 1);
  // The same words in a second post: refused, never tied to the first one's place in Zernio.
  let twin = await ok({ do: 'create', set: { text: p.text, media: p.media, comment: p.comment, date: p.date, networks: ['linkedin'] } }); twin = await ok({ do: 'approve', id: twin.id, rev: twin.rev }); assert.match(twin.zernio.linkedin.error, /same text/i); await ok({ do: 'trash', id: twin.id }); assert.equal(Z.posts.size, 1);
  // Deleted by hand in Zernio: a change puts it back.
  Z.posts.clear(); p = await ok({ do: 'save', id: p.id, rev: p.rev, set: { text: 'Back again' } }); assert.deepEqual(inZernio(), ['linkedin scheduled']);

  // Not ready: said before anything is sent.
  calls = Z.log.length;
  for (const [set, why] of [[{ text: ' ', date: day(5) }, 'no text'], [{ text: 'x'.repeat(3001), date: day(5) }, '3,000'], [{ text: 'x', x: ['y'.repeat(281)], date: day(5) }, 'Part 1'], [{ text: 'x', threads: ['ok', 'y'.repeat(501)], date: day(5) }, 'Part 2'], [{ text: 'x', account: 'ms', date: day(5) }, 'picture'], [{ text: 'x', networks: [], date: day(5) }, 'network']]) { const q = await ok({ do: 'create', set }); assert.ok(q.problems.some((w) => w.includes(why)), JSON.stringify([why, q.problems])); const r = await no({ do: 'approve', id: q.id, rev: q.rev }, 409, 'not_ready'); assert.deepEqual(r.problems, q.problems); }
  for (const date of [day(-1), '']) { const q = await ok({ do: 'create', set: { text: 'x', date } }); await no({ do: 'approve', id: q.id, rev: q.rev }, 409, 'past'); }
  const idea = await ok({ do: 'create', set: { text: 'x', kind: 'idea', date: day(5) } }); await no({ do: 'approve', id: idea.id, rev: idea.rev }, 409, 'idea');
  await no({ do: 'approve', id: t.id, rev: 2 }, 503, 'no_zernio', keyless); assert.equal((await ok({ do: 'list' }, keyless)).ready, false); assert.equal(Z.log.length, calls);
  assert.ok((await ok({ do: 'create', set: { text: 'See https://example.com/' + 'a'.repeat(300), x: ['See https://example.com/' + 'a'.repeat(300)], networks: ['x'] } })).problems.length === 0); // X counts any link as 23

  // Mārketinga Skola goes to its own pages; a PDF is a document on LinkedIn and its cover elsewhere.
  let ms = await ok({ do: 'create', set: { title: 'MS', account: 'ms', text: 'Labdien', media: ['https://x.co/deck.pdf'], date: day(9) } }); assert.deepEqual(ms.networks, ['facebook', 'instagram', 'linkedin']); calls = Z.log.length;
  ms = await ok({ do: 'approve', id: ms.id, rev: ms.rev }); const m = Object.fromEntries(Z.log.slice(calls).map((l) => [l.body.platforms[0].platform, l.body]));
  assert.deepEqual([m.linkedin.mediaItems[0], m.linkedin.platforms[0], m.instagram.mediaItems[0], m.facebook.platforms[0].accountId], [{ type: 'document', url: 'https://x.co/deck.pdf' }, { platform: 'linkedin', accountId: '6aea59d52f4c6a11c0bc9821', platformSpecificData: { documentTitle: 'MS' } }, { type: 'image', url: 'https://x.co/deck-cover.jpg' }, '6aea59096a9b93d45b932f73']);

  // The day has come: what went out is marked with its link, what failed says why and can be sent again. A month passes in `later`.
  const z = (net) => Z.posts.get(ms.zernio[net].id);
  Object.assign(z('linkedin'), { status: 'published', url: 'https://live/li' }); Object.assign(z('facebook'), { status: 'published', url: 'https://live/fb' }); Object.assign(z('instagram'), { status: 'failed', error: 'Token expired' });
  await ok({ do: 'refresh' }, later); ms = await get(ms.id, later); assert.deepEqual([ms.zernio.linkedin.url, ms.zernio.instagram.status, ms.zernio.instagram.error, ms.sent], ['https://live/li', 'failed', 'Token expired', true]);
  // Typing on, a note, the minute check: none of them sends a failed one again. It may be out already, so only "Try again" does.
  calls = Z.log.length; ms = await ok({ do: 'save', id: ms.id, rev: ms.rev, set: { text: 'Lab' } }, later); ms = await ok({ do: 'save', id: ms.id, rev: ms.rev, set: { notes: 'x' } }, later); await ok({ do: 'refresh' }, later); await ok({ do: 'refresh', all: true }, later);
  assert.ok(!Z.log.slice(calls).some((l) => l.method !== 'GET')); assert.equal((await get(ms.id, later)).zernio.instagram.status, 'failed');
  ms = await ok({ do: 'save', id: ms.id, rev: ms.rev, set: { text: 'Labrīt' } }, later); const gone = ms.zernio.instagram.id; calls = Z.log.length; ms = await ok({ do: 'sync', id: ms.id }, later);
  assert.deepEqual(Z.log.slice(calls).map((l) => l.method), ['GET', 'DELETE', 'POST']); assert.ok(!Z.posts.has(gone)); assert.deepEqual([ms.zernio.instagram.status, ms.zernio.instagram.error], ['published', undefined]); // new words: the old one goes, a new one goes out now
  assert.deepEqual([Z.log.at(-1).body.content, Z.log.at(-1).body.publishNow, Z.log.at(-1).body.scheduledFor], ['Labrīt', true, undefined]);
  calls = Z.log.length; await no({ do: 'save', id: ms.id, rev: ms.rev, set: { text: 'Too late' } }, 409, 'sent', later); await ok({ do: 'save', id: ms.id, rev: ms.rev, set: { notes: 'did well' } }, later); await no({ do: 'order', order: [], dates: { [ms.id]: { date: day(60), time: '09:00' } } }, 409, 'sent', later); assert.equal(Z.log.length, calls);
  // Its time passed while Zernio had never confirmed it: never sent late by itself.
  let lost = await ok({ do: 'create', set: { text: 'Lost one', date: day(4), networks: ['linkedin'] } }); Z.state.fail = 503; lost = await ok({ do: 'approve', id: lost.id, rev: lost.rev }); Z.state.fail = 0; calls = Z.log.length;
  await ok({ do: 'refresh' }, later); lost = await ok({ do: 'sync', id: lost.id }, later); assert.match(lost.zernio.linkedin.error, /never confirmed/); assert.ok(!Z.log.slice(calls).some((l) => l.method === 'POST')); assert.equal((await ok({ do: 'takeback', id: lost.id }, later)).approved, false);

  let f = await ok({ do: 'create', set: { text: 'Same words', date: day(3), networks: ['linkedin'] } }); f = await ok({ do: 'approve', id: f.id, rev: f.rev }); Object.assign(Z.posts.get(f.zernio.linkedin.id), { status: 'failed', error: 'Busy' }); await ok({ do: 'refresh' }, later);
  calls = Z.log.length; f = await ok({ do: 'sync', id: f.id }, later); assert.deepEqual([Z.log.slice(calls).map((l) => l.tail), f.zernio.linkedin.status], [['retry'], 'published']); // the same words: Zernio's own retry

  // A network switched off while Zernio is down is still going out there: the page is told, and the next check takes it out.
  let w = await ok({ do: 'create', set: { text: 'Two places', date: day(3), networks: ['linkedin', 'facebook'] } }); w = await ok({ do: 'approve', id: w.id, rev: w.rev }); const fb = w.zernio.facebook.id;
  Object.assign(Z.state, { fail: 503, failOn: 'DELETE' }); w = await ok({ do: 'save', id: w.id, rev: w.rev, set: { networks: ['linkedin'] } }); Z.state.fail = 0; assert.ok(Z.posts.has(fb) && w.zernio.facebook.id && w.zernio.facebook.error); await ok({ do: 'refresh' }); assert.ok(!Z.posts.has(fb)); assert.equal((await get(w.id)).zernio.facebook, undefined);
  // A change that did not arrive says what would go out, and arrives with the next check.
  Object.assign(Z.state, { fail: 503, failOn: 'PUT' }); w = await ok({ do: 'save', id: w.id, rev: w.rev, set: { text: 'Newer' } }); Z.state.fail = 0; assert.match(w.zernio.linkedin.error, /before this change/); await ok({ do: 'refresh' }); w = await get(w.id); assert.equal(w.zernio.linkedin.error, undefined); assert.equal(Z.posts.get(w.zernio.linkedin.id).body.content, 'Newer');
  // If the old words did go out, that is said too, not covered by the new ones.
  Object.assign(Z.state, { fail: 503, failOn: 'PUT' }); w = await ok({ do: 'save', id: w.id, rev: w.rev, set: { text: 'Newest' } }); Object.assign(Z.posts.get(w.zernio.linkedin.id), { status: 'published', url: 'https://live/w' }); await ok({ do: 'refresh' }, later); Object.assign(Z.state, { fail: 0, failOn: '' }); w = await get(w.id, later); assert.deepEqual([w.zernio.linkedin.status, w.zernio.linkedin.old], ['published', true]);

  // Being sent this very moment, or within the minute: too late to take back, and it says so instead of "it will not go out".
  let v = await ok({ do: 'create', set: { text: 'Leaving', date: day(3), networks: ['linkedin'] } }); v = await ok({ do: 'approve', id: v.id, rev: v.rev }); const vz = Z.posts.get(v.zernio.linkedin.id);
  vz.status = 'publishing'; assert.match((await no({ do: 'takeback', id: v.id }, 502, 'still_scheduled')).why, /right now/); assert.ok(Z.posts.has(v.zernio.linkedin.id) && (await get(v.id)).approved);
  Object.assign(vz, { status: 'scheduled' }); vz.body.scheduledFor = new Date(Date.now() + 40000).toISOString(); await no({ do: 'trash', id: v.id }, 502, 'still_scheduled'); Object.assign(vz, { status: 'published', url: 'https://live/v' });
  v = await ok({ do: 'takeback', id: v.id }); assert.deepEqual([v.sent, v.approved, v.zernio.linkedin.url], [true, false, 'https://live/v']); // it was out: said, and never sent a second time
  // Zernio stopped it by itself, long before its day: found when the page opens, not a day too late.
  let k = await ok({ do: 'create', set: { text: 'Stopped', date: day(3), networks: ['linkedin'] } }); k = await ok({ do: 'approve', id: k.id, rev: k.rev }); Z.posts.get(k.zernio.linkedin.id).status = 'cancelled'; await ok({ do: 'refresh', all: true }); k = await get(k.id); assert.match(k.zernio.linkedin.error, /stopped/); k = await ok({ do: 'save', id: k.id, rev: k.rev, set: { notes: 'why?' } }); assert.equal(Z.posts.get(k.zernio.linkedin.id).status, 'cancelled'); k = await ok({ do: 'sync', id: k.id }); assert.deepEqual([k.zernio.linkedin.status, k.zernio.linkedin.error], ['scheduled', undefined]);
  // Never sure of words that may not be there: a lost answer and then a failed update, or an update that arrived without us knowing and is typed back.
  let u = await ok({ do: 'create', set: { text: 'One', date: day(3), networks: ['linkedin'] } }); const there = () => [...Z.posts.values()].map((q) => q.body.content).filter((c) => /^(One|Two|Three)$/.test(c));
  Z.state.lose = true; u = await ok({ do: 'approve', id: u.id, rev: u.rev }); Object.assign(Z.state, { fail: 503, failOn: 'PUT' }); u = await ok({ do: 'save', id: u.id, rev: u.rev, set: { text: 'Two' } }); Object.assign(Z.state, { fail: 0, failOn: '' }); assert.deepEqual(there(), ['One']); await ok({ do: 'sync', id: u.id }); assert.deepEqual(there(), ['Two']);
  await ok({ do: 'takeback', id: u.id }); u = await get(u.id); Z.state.lose = true; u = await ok({ do: 'approve', id: u.id, rev: u.rev }); Z.state.reject = 'No'; u = await ok({ do: 'save', id: u.id, rev: u.rev, set: { text: 'One' } }); Z.state.reject = ''; assert.deepEqual(there(), ['Two']); await ok({ do: 'refresh' }); assert.deepEqual(there(), ['One']); u = await ok({ do: 'save', id: u.id, rev: u.rev, set: { text: 'Two' } });
  Z.state.losePut = true; u = await ok({ do: 'save', id: u.id, rev: u.rev, set: { text: 'Three' } }); assert.deepEqual(there(), ['Three']); u = await ok({ do: 'save', id: u.id, rev: u.rev, set: { text: 'Two' } }); assert.deepEqual([there(), u.zernio.linkedin.error], [['Two'], undefined]);
  // Gone from Zernio, sent again, and that answer got lost: the next check finds it.
  Z.posts.delete(u.zernio.linkedin.id); await ok({ do: 'refresh', all: true }); assert.match((await get(u.id)).zernio.linkedin.error, /no longer/); Z.state.lose = true; await ok({ do: 'sync', id: u.id }); await ok({ do: 'refresh' }); u = await get(u.id); assert.deepEqual([u.zernio.linkedin.status, u.zernio.linkedin.error, there()], ['scheduled', undefined, ['Two']]); await ok({ do: 'takeback', id: u.id });
  // Another 404 is about the account, not the post: the post stays known, so it can still be taken back.
  Z.state.loose = true; k = await ok({ do: 'save', id: k.id, rev: k.rev, set: { text: 'Loose' } }); Z.state.loose = false; assert.match(k.zernio.linkedin.error, /Account not found/); const kz = k.zernio.linkedin.id; assert.ok(kz); await ok({ do: 'takeback', id: k.id }); assert.ok(!Z.posts.has(kz));
  // The server stopped between the yes and Zernio: the next check sends it.
  k = await ok({ do: 'create', set: { text: 'Half way', date: day(3), networks: ['linkedin'] } }); const store = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')); store.posts.find((p) => p.id === k.id).approved = true; fs.writeFileSync(tmp + '/posts.json', JSON.stringify(store)); await ok({ do: 'refresh' }); assert.equal((await get(k.id)).zernio.linkedin?.status, 'scheduled');
  // Fewer parts, no comment any more: nothing of the old thread or comment stays behind, whatever Zernio does with what is left out.
  let h = await ok({ do: 'create', set: { text: 'Thread', x: ['One', 'Two'], comment: 'Link', date: day(3), networks: ['linkedin', 'x'] } }); h = await ok({ do: 'approve', id: h.id, rev: h.rev }); h = await ok({ do: 'save', id: h.id, rev: h.rev, set: { x: ['Only one'], comment: '' } });
  for (const net of ['linkedin', 'x']) assert.deepEqual(Object.keys(Z.posts.get(h.zernio[net].id).body.platforms[0].platformSpecificData ?? {}), [], net); assert.equal(Z.posts.get(h.zernio.x.id).body.content, 'Only one');

  // A keyword (Mārketinga Skola only): whoever comments it gets the guide. A text that asks for one without it cannot be approved.
  const guide = 'https://marketingaskola.lv/celvedis', ask4 = 'Komentē META un atsūtīsim ceļvedi.', pic = ['https://x.co/a.jpg'], dms = () => [...Z.dms.values()], dmCalls = (from) => Z.log.slice(from).filter((l) => l.what === 'comment-automations').map((l) => l.method);
  for (const [set, why] of [[{ text: ask4 }, /META/], [{ text: 'Ieraksti komentāros “META” un viss.' }, /META/], [{ text: ask4, keyword: 'META' }, /no guide/], [{ text: ask4, keyword: 'META', guide: 'marketingaskola.lv/x' }, /link/], [{ text: 'Labdien', keyword: 'META', guide }, /never asks/], [{ text: 'Labdien', guide }, /no keyword/]]) { const q = await ok({ do: 'create', set: { account: 'ms', media: pic, date: day(5), ...set } }); assert.match(q.problems.join(' '), why, JSON.stringify(set)); await no({ do: 'approve', id: q.id, rev: q.rev }, 409, 'not_ready'); }
  for (const text of ['Komentē, ko domā.', 'Komentē zemāk!', 'Paldies par komentāriem ASV klientiem']) assert.deepEqual((await ok({ do: 'create', set: { account: 'ms', media: pic, text } })).problems, [], text);
  for (const set of [{ keyword: 'META' }, { guide }, { account: 'ms', keyword: 'TWO WORDS' }, { account: 'ms', keyword: 5 }, { account: 'ms', guide: ['x'] }]) await no({ do: 'create', set: { text: 'x', ...set } }, 400, 'Invalid ' + Object.keys(set).at(-1));
  // Approved: one answer per network, waiting for that network's post. LinkedIn has no private replies, so the link is in the reply.
  calls = Z.log.length; let g = await ok({ do: 'create', set: { title: 'Guide', account: 'ms', text: ask4, media: pic, date: day(5), keyword: 'meta', guide } }); assert.deepEqual([g.keyword, g.guide, g.problems], ['META', guide, []]); assert.equal(Z.log.length, calls);
  g = await ok({ do: 'approve', id: g.id, rev: g.rev }); assert.equal(Z.dms.size, 3); const of = (net) => Z.dms.get(g.zernio[net].dm?.id);
  for (const net of ['facebook', 'instagram']) assert.deepEqual([of(net).postId, of(net).keywords, of(net).matchMode, of(net).buttons, of(net).publicReplyPolicy, !!of(net).commentReply], [g.zernio[net].id, ['META'], 'word', [{ type: 'url', title: 'Atvērt materiālu', url: guide }], 'after_dm', true], net);
  assert.ok(of('linkedin').commentReply.endsWith(' ' + guide)); assert.equal(of('linkedin').postId, g.zernio.linkedin.id);
  // Another guide changes the answers and not the posts; a note changes nothing.
  calls = Z.log.length; g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { guide: guide + '2' } }); assert.deepEqual(Z.log.slice(calls).map((l) => l.what + ' ' + l.method), Array(3).fill('comment-automations PATCH')); assert.equal(of('facebook').buttons[0].url, guide + '2');
  calls = Z.log.length; g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { notes: 'x' } }); await ok({ do: 'refresh' }); assert.equal(Z.log.length, calls);
  // The post is made anew in Zernio (its first comment went): the answer moves along to the new one.
  g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { comment: 'Link' } }); const before = g.zernio.linkedin.id; g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { comment: '' } }); assert.notEqual(g.zernio.linkedin.id, before); assert.equal(of('linkedin').postId, g.zernio.linkedin.id); assert.equal(Z.dms.size, 3);
  // Deleted by hand in Zernio: a change puts it back. No keyword any more, or taken back: gone.
  Z.dms.delete(g.zernio.facebook.dm.id); g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { guide } }); assert.equal(Z.dms.size, 3); assert.equal(of('facebook').buttons[0].url, guide);
  g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { text: 'Labdien', keyword: '', guide: '' } }); assert.equal(Z.dms.size, 0); g = await ok({ do: 'save', id: g.id, rev: g.rev, set: { text: ask4, keyword: 'META', guide } }); assert.equal(Z.dms.size, 3);
  g = await ok({ do: 'takeback', id: g.id }); assert.equal(Z.dms.size, 0); assert.equal(g.zernio.facebook, undefined);
  // The answer got lost on the way: said, and the next check finds the one that was made instead of making two.
  Z.state.loseDm = true; g = await ok({ do: 'approve', id: g.id, rev: g.rev }); assert.match(g.zernio.facebook.dm.error, /did not answer/); assert.deepEqual([g.zernio.facebook.status, g.zernio.facebook.error, g.zernio.instagram.dm.error], ['scheduled', undefined, undefined]);
  await ok({ do: 'refresh' }); g = await get(g.id); assert.equal(g.zernio.facebook.dm.error, undefined); assert.equal(Z.dms.size, 3); g = await ok({ do: 'takeback', id: g.id });
  // Zernio refuses it: its own words, not asked again every minute, only by "Try again". The post itself stands.
  Z.state.rejectDm = 'Inbox is off'; g = await ok({ do: 'approve', id: g.id, rev: g.rev }); assert.match(g.zernio.instagram.dm.error, /Inbox is off/); assert.equal(g.zernio.instagram.status, 'scheduled'); calls = Z.log.length; await ok({ do: 'refresh' }); assert.deepEqual(dmCalls(calls), []);
  Z.state.rejectDm = ''; g = await ok({ do: 'sync', id: g.id }); assert.equal(g.zernio.instagram.dm.error, undefined); assert.equal(Z.dms.size, 3); g = await ok({ do: 'takeback', id: g.id });
  // Zernio's plan has no answers at all: then the yes is refused, as the text would promise what nobody sends. A post without a keyword is not held up.
  Z.state.noInbox = true; calls = Z.log.length; assert.match((await no({ do: 'approve', id: g.id, rev: g.rev }, 409, 'not_ready')).problems.join(' '), /plan/); assert.equal((await get(g.id)).approved, false); assert.ok(Z.log.slice(calls).every((l) => l.method === 'GET'));
  { let q = await ok({ do: 'create', set: { account: 'ms', text: 'Bez atslēgvārda', media: pic, date: day(6) } }); q = await ok({ do: 'approve', id: q.id, rev: q.rev }); assert.equal(q.zernio.facebook.status, 'scheduled'); await ok({ do: 'trash', id: q.id }); } Z.state.noInbox = false;
  // It went out before the answer was there: made for the post that is out, by the network's own id. Taking the rest back leaves it.
  Object.assign(Z.state, { fail: 503, failAt: 'comment-automations' }); g = await ok({ do: 'approve', id: g.id, rev: g.rev }); assert.match(g.zernio.facebook.dm.error, /did not answer/); Object.assign(Z.state, { fail: 0, failAt: '' }); Object.assign(Z.posts.get(g.zernio.facebook.id), { status: 'published', url: 'https://live/g' });
  await ok({ do: 'refresh', all: true }); g = await get(g.id); assert.deepEqual([g.zernio.facebook.status, g.zernio.facebook.dm.error, of('facebook').platformPostId, of('facebook').postId], ['published', undefined, 'live-' + g.zernio.facebook.id, undefined]); assert.equal(of('instagram').postId, g.zernio.instagram.id);
  calls = Z.log.length; await ok({ do: 'refresh' }); assert.equal(Z.log.length, calls); g = await ok({ do: 'takeback', id: g.id }); assert.equal(Z.dms.size, 1); assert.equal(dms()[0].platformPostId, 'live-' + g.zernio.facebook.id);
  // Posts kept from before there were keywords still open and save.
  { const s = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')); for (const p of s.posts) { delete p.keyword; delete p.guide; } fs.writeFileSync(tmp + '/posts.json', JSON.stringify(s)); } g = await get(g.id); assert.deepEqual([g.keyword, g.guide], ['', '']); assert.equal((await get(idea.id)).keyword, '');

  // Pictures: a real picture gets a public address nobody can guess, without where and when it was taken. Anything else is refused.
  const file = (bytes, name) => { const f = new FormData(); f.set('do', 'upload'); f.set('file', new Blob([bytes]), name); return f; };
  const jpg = fs.readFileSync(new URL('../public/og-home.jpg', import.meta.url)), exif = Buffer.concat([jpg.subarray(0, 2), Buffer.from('ffe1000e', 'hex'), Buffer.from('Exif\0\0GPSGPS'), jpg.subarray(2)]);
  const up = await ok(file(exif, 'a.jpg')); assert.match(up.url, /^https?:\/\/[^/]+\/api\/media\.php\/[0-9a-f]{32}\.jpg$/); const back = await fetch(up.url.replace(/^https?:\/\/[^/]+/, site)); assert.equal(back.headers.get('content-type'), 'image/jpeg'); const bytes = Buffer.from(await back.arrayBuffer()); assert.ok(bytes.length > 10000 && !bytes.includes('GPSGPS'));
  assert.match((await ok(file('%PDF-1.7 x', 'a.pdf'))).url, /\.pdf$/);
  const film = await ok(file(Buffer.concat([Buffer.from('00000020', 'hex'), Buffer.from('ftypisom'), Buffer.alloc(40)]), 'a.mp4')); assert.match(film.url, /\.mp4$/); assert.equal((await fetch(film.url.replace(/^https?:\/\/[^/]+/, site))).headers.get('content-type'), 'video/mp4');
  for (const [bytes2, name] of [['\0\0\0\x20ftypheic\0\0\0\0', 'a.heic'], ['<?php echo 1;', 'a.jpg'], ['<svg onload=alert(1)>', 'a.svg'], ['', 'a.jpg']]) assert.equal((await ask(file(bytes2, name))).status, 400, name);
  assert.equal((await ask(file(jpg, 'a.jpg'), { cookie: '' })).status, 401);
  for (const bad of ['posts.json', '../posts.json', '..%2Fposts.json', '0'.repeat(32) + '.jpg', '']) assert.equal((await fetch(site + '/api/media.php/' + bad)).status, 404, bad);

  // What Rihards says about a post is kept with the words it was about. Nothing said by mistake about a newer text, and no job for Claude on a post that is settled.
  let s2 = await ok({ do: 'create', set: { title: 'Said', text: 'First words', media: ['https://x.co/old.jpg'], date: day(6), networks: ['linkedin'] } });
  for (const [b, e] of [[{ about: 'text' }, 'Invalid say'], [{ about: 'text', say: 5 }, 'Invalid say'], [{ about: 'text', say: 'x'.repeat(3001) }, 'Invalid say'], [{ about: 'note', say: ' ' }, 'Invalid say'], [{ about: 'z', say: 'x' }, 'Invalid about']]) await no({ do: 'say', id: s2.id, rev: s2.rev, ...b }, 400, e);
  assert.equal((await no({ do: 'say', id: s2.id, rev: 9, about: 'text', say: 'x' }, 409, 'changed')).post.text, 'First words');
  s2 = await ok({ do: 'say', id: s2.id, rev: s2.rev, about: 'text', say: ' Too long \r\n' }); s2 = await ok({ do: 'say', id: s2.id, rev: s2.rev, about: 'picture', say: '' });
  assert.deepEqual(s2.said.map(({ about, say, was, now }) => [about, say, was, now]), [['text', 'Too long', 'First words', null], ['picture', '', ['https://x.co/old.jpg'], null]]); assert.equal(s2.rev, 3);
  s2 = await ok({ do: 'save', id: s2.id, rev: s2.rev, set: { text: 'Typed by hand' } }); assert.equal(s2.said[0].now, null); // only Claude's edit answers it
  await no({ do: 'save', id: s2.id, rev: s2.rev, set: { said: [] } }, 400, 'Invalid said');
  s2 = await ok({ do: 'unsay', id: s2.id, said: s2.said[1].id }); assert.deepEqual(s2.said.map((x) => x.say), ['Too long']);
  s2 = await ok({ do: 'approve', id: s2.id, rev: s2.rev }); await no({ do: 'say', id: s2.id, rev: s2.rev, about: 'text', say: 'x' }, 409, 'approved'); s2 = await ok({ do: 'say', id: s2.id, rev: s2.rev, about: 'note', say: 'Good one' }); assert.ok(s2.approved && s2.said.length === 2);

  // Deleting for good: only what is in the bin, all of it or nothing, and never a post Zernio still has.
  const up1 = await ok(file(jpg, 'a.jpg')), up2 = await ok(file(jpg, 'b.jpg')), up3 = await ok(file(jpg, 'c.jpg')), there2 = (u) => fs.existsSync(tmp + '/media/' + u.url.split('/').pop());
  let j1 = await ok({ do: 'create', set: { title: 'Junk', text: 'Bad '.repeat(100), media: [up1.url, up2.url, 'https://x.co/../../posts.json'] } }); const j2 = await ok({ do: 'create', set: { title: 'Kept', text: 'Good', media: [up2.url] } }), count = (await list()).length;
  await no({ do: 'purge', ids: [j1.id] }, 409, 'not_deleted'); await no({ do: 'purge', ids: [s2.id] }, 409, 'not_deleted');
  j1 = await ok({ do: 'say', id: j1.id, rev: j1.rev, about: 'picture', say: 'Ugly' }); { const s = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')); s.posts.find((p) => p.id === j1.id).said[0].was = [up3.url]; fs.writeFileSync(tmp + '/posts.json', JSON.stringify(s)); }
  j1 = await ok({ do: 'trash', id: j1.id }); j1 = await ok({ do: 'say', id: j1.id, rev: j1.rev, about: 'note', say: 'Nobody talks like this' }); await no({ do: 'say', id: j1.id, rev: j1.rev, about: 'text', say: 'x' }, 409, 'trashed');
  for (const ids of [undefined, [], 'x', [5]]) await no({ do: 'purge', ids }, 400, 'Invalid ids');
  await no({ do: 'purge', ids: [j1.id, j2.id] }, 409, 'not_deleted'); await no({ do: 'purge', ids: [j1.id, 'nope'] }, 404, 'not_found'); assert.equal((await list()).length, count); assert.ok(there2(up1));
  { const s = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')), p = s.posts.find((p) => p.id === j1.id); p.zernio = { linkedin: { try: 1, id: 'z9', status: 'scheduled' } }; fs.writeFileSync(tmp + '/posts.json', JSON.stringify(s)); await no({ do: 'purge', ids: [j1.id] }, 409, 'still_scheduled'); p.zernio = {}; fs.writeFileSync(tmp + '/posts.json', JSON.stringify(s)); }
  assert.equal((await ask({ do: 'purge', ids: [j1.id] }, { cookie: '' })).status, 401);
  assert.deepEqual((await ok({ do: 'purge', ids: [j1.id, j1.id] })).gone, [j1.id]); assert.equal((await list()).length, count - 1); await no({ do: 'restore', id: j1.id }, 404, 'not_found');
  assert.deepEqual([there2(up1), there2(up2), there2(up3)], [false, true, false]); // a picture another post has stays
  { const t = JSON.parse(fs.readFileSync(tmp + '/posts.json', 'utf8')).thrown; assert.deepEqual([t.length, t[0].title, t[0].start.length, t[0].said.map((x) => x.say)], [1, 'Junk', 200, ['Ugly', 'Nobody talks like this']]); }

  // Nothing is lost: a copy from before the first change of the day, and a broken file is never written over.
  const copies = fs.readdirSync(tmp).filter((f) => /^posts-\d{4}-\d\d-\d\d\.json$/.test(f)); assert.ok(copies.length >= 1); assert.equal(fs.statSync(tmp + '/posts.json').mode & 0o077, 0);
  fs.writeFileSync(tmp + '/posts.json', '{"posts":[{"id'); await no({ do: 'create', set: { text: 'x' } }, 500, 'storage'); assert.equal(fs.readFileSync(tmp + '/posts.json', 'utf8'), '{"posts":[{"id');
  console.log('posts ok');
} finally { for (const p of servers) p.kill(); Z.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
