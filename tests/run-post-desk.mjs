// Post Desk on this computer: the real page and PHP, already signed in, with a stand-in Zernio, so nothing is ever posted.
// node tests/run-post-desk.mjs [port]   (or "post-desk" in .claude/launch.json). DESK_STORE keeps the posts between runs.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { fakeZernio } from './fake-zernio.mjs';

const port = process.argv[2] || '8093', site = 'http://localhost:' + port, pub = fileURLToPath(new URL('../public', import.meta.url)), dir = process.env.DESK_STORE || os.tmpdir() + '/post-desk-local';
const Z = fakeZernio(); await new Promise((r) => Z.server.listen(0, r));
fs.mkdirSync(dir, { recursive: true });
if (fs.existsSync(dir + '/posts.json')) fs.writeFileSync(dir + '/posts.json', JSON.stringify({ ...JSON.parse(fs.readFileSync(dir + '/posts.json', 'utf8')), moved: true })); // nothing to fetch from Notion here
fs.writeFileSync(dir + '/state.json', JSON.stringify({ in: { [createHash('sha256').update('local').digest('hex')]: Math.floor(Date.now() / 1000) + 1e7 } }));
// The real cookie needs https, so it is set here; and folders are served as .htaccess does it.
fs.writeFileSync(dir + '/router.php', `<?php $_COOKIE['__Host-desk'] = 'local'; $f = '${pub}' . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH); if (is_file("$f/index.html")) { readfile("$f/index.html"); return true; } return false;`);
const php = spawn('php', ['-d', 'upload_max_filesize=30M', '-d', 'post_max_size=32M', '-S', 'localhost:' + port, '-t', pub, dir + '/router.php'], { stdio: 'inherit', env: { ...process.env, DESK_STORE: dir, RZ_SITE: site, RZ_ZERNIO_KEY: 'test-key', RZ_ZERNIO_URL: `http://localhost:${Z.server.address().port}` } });
process.on('exit', () => php.kill()); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit());
const first = !fs.existsSync(dir + '/posts.json'); if (first) fs.writeFileSync(dir + '/posts.json', '{"posts":[],"moved":true}');
if (first) setTimeout(async () => {
  for (const set of [{ title: 'A post with a day', text: 'The first line.\n\nAnd the rest of it.', date: '2027-03-02' }, { title: 'Another one', text: 'Second post.', date: '2027-03-05' }, { title: 'Waiting', text: 'No day yet.' }, { title: 'An idea', kind: 'idea', notes: 'What it could be about.' }]) await fetch(site + '/api/posts.php', { method: 'POST', headers: { origin: site }, body: JSON.stringify({ do: 'create', set }) });
}, 1000);
