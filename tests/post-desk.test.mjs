// node tests/post-desk.test.mjs : the page logic of Post Desk (/tools/posts): dates, order, where a feed cuts a post.
import assert from 'node:assert/strict';
globalThis.window = globalThis;
await import('../public/tools/posts/core.js');
const D = globalThis.Desk, now = { iso: '2026-12-24', time: '12:00' };

assert.equal(D.fmtDate('2026-12-29'), 'Tue 29 Dec'); assert.equal(D.fmtDate(''), 'No day yet');
assert.deepEqual(['2026-12-29', '2027-01-01', '2027-01-03'].map(D.nextDay), ['2027-01-01', '2027-01-05', '2027-01-05']); // Tuesdays and Fridays

const post = (id, date, o = {}) => ({ id, date, time: '09:00', account: 'me', kind: 'post', approved: false, trashed: 0, sent: false, zernio: {}, networks: ['linkedin'], ...o });
const M = post('M', '2026-12-20'), A = post('A', '2026-12-29'), B = post('B', '2027-01-04', { time: '10:30' }), C = post('C', '2027-01-08'), U = post('U', ''), V = post('V', ''), S = post('S', '2027-01-04', { account: 'ms' });
const all = [M, A, B, S, C, U, V], move = (id, before) => D.move(all, id, before, now), dates = (m) => Object.fromEntries(Object.entries(m.dates).map(([k, d]) => [k, d.date && d.date + (d.time === '09:00' ? '' : ' ' + d.time)]));

// Among dated posts the days stay and the posts take them; the other account and a missed post are left alone.
assert.deepEqual(dates(move('C', 'A')), { C: '2026-12-29', A: '2027-01-04 10:30', B: '2027-01-08' });
assert.deepEqual(dates(move('A', 'C')), { B: '2026-12-29', A: '2027-01-04 10:30' });
assert.deepEqual(dates(move('A', 'end')), { B: '2026-12-29', C: '2027-01-04 10:30', A: '2027-01-08' });
assert.deepEqual(dates(move('A', 'S')), { B: '2026-12-29', A: '2027-01-04 10:30' }); // in front of the other account's post: the next one of its own, C, is what counts
assert.deepEqual(dates(move('B', 'B')), {}); assert.deepEqual(dates(move('B', 'C')), {});
// A post without a day, or a missed one, takes the place it is put in; the rest move on and the last one gets a new day.
assert.deepEqual(dates(move('U', 'B')), { U: '2027-01-04 10:30', B: '2027-01-08', C: '2027-01-12' });
assert.deepEqual(dates(move('M', 'end')), { M: '2027-01-12' });
assert.deepEqual(dates(D.move([U], 'U', 'end', now)), { U: '2026-12-25' });
// Put among the ones without a day, it loses its own. Those keep the order they are given.
assert.deepEqual([dates(move('B', 'V')), move('B', 'V').order], [{ B: '' }, ['U', 'B', 'V']]);
assert.deepEqual([dates(move('V', 'U')), move('V', 'U').order], [{}, ['V', 'U']]);
assert.deepEqual(move('A', 'none').order, ['U', 'V', 'A']);

// Up and down: one place at a time; up from the ones without a day goes onto the calendar.
const step = (id, by) => D.step(all, id, by, now);
assert.deepEqual(dates(D.move(all, 'C', step('C', -1), now)), { C: '2027-01-04 10:30', B: '2027-01-08' }); assert.deepEqual(dates(D.move(all, 'A', step('A', 1), now)), { B: '2026-12-29', A: '2027-01-04 10:30' });
assert.equal(step('A', -1), null); assert.equal(step('C', 1), null); assert.equal(step('U', -1), 'end'); assert.equal(step('U', 1), 'none'); assert.equal(step('V', 1), null); assert.equal(step('V', -1), 'U'); assert.equal(step('M', 1), 'A');

// What the list says about each.
const say = (o, date = '2026-12-29') => D.status(post('x', date, o), now);
assert.deepEqual([say({}), say({}, '2026-12-24'), say({}, ''), say({ kind: 'idea' }), say({ trashed: 5 }), say({ approved: true, zernio: { linkedin: { status: 'scheduled' } } })], ['draft', 'missed', 'draft', 'idea', 'trash', 'approved']);
assert.equal(say({ approved: true, zernio: { linkedin: { status: 'scheduled', error: 'x' } } }), 'problem'); assert.equal(say({ approved: true }), 'problem'); // approved, but not in Zernio
for (const status of ['scheduled', 'published']) assert.equal(say({ approved: true, sent: status === 'published', zernio: { linkedin: { status, dm: { error: 'no' } } } }), 'problem'); // nobody would get the guide
assert.equal(say({ sent: true, approved: true, zernio: { linkedin: { status: 'published' } } }), 'published'); assert.equal(say({ sent: true, approved: true, networks: ['linkedin', 'x'], zernio: { linkedin: { status: 'published' }, x: { status: 'failed', error: 'no' } } }), 'problem');
// A network that was switched off but would not come out of Zernio still goes out, so it is not simply "Scheduled". One that is out already is no worry.
assert.equal(say({ approved: true, zernio: { linkedin: { status: 'scheduled' }, x: { id: 'z', status: 'scheduled', error: 'no answer' } } }), 'problem'); assert.equal(say({ approved: true, sent: true, zernio: { linkedin: { status: 'published' }, x: { id: 'z', status: 'published' } } }), 'published');
assert.equal(say({ sent: true, zernio: {} }), 'published'); // from before Post Desk kept its own

assert.deepEqual(D.fold('word '.repeat(60), 210, 3).cut, true); assert.equal(D.fold('Short', 210, 3).cut, false); assert.equal(D.fold('a\n\nb\nc', 210, 3).shown, 'a\n\nb');
assert.equal(D.weight('abc 🎸 https://example.com/a/very/long/address/indeed'), 3 + 1 + 2 + 1 + 23);
assert.deepEqual([D.kind('https://x/a.pdf'), D.kind('https://x/a.MP4'), D.kind('https://x/a.jpg?x=1')], ['pdf', 'video', 'image']);
console.log('post desk ok');
