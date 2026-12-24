<?php
// The one sign-in for everything under /tools, and Claude OS online (Desk): the private copy of the page on Rihards' Mac. POST only.
//   The Mac   signs every upload with its own key; only the public half is here, so this repo holds no secret.
//   Rihards   signs in with his password for the portrait stores' staff pages, or with a one-time code mailed to DESK_EMAIL.
//   Staff     sign in with their own password for those pages and get the video tool, nothing else here.
//   A device  stays signed in for 90 days after it was last used (a cookie).
//   Forgot    a staff member who forgot that password gets a link by mail, from here, to choose a new one (`forgot`).
//   A pass    lets the video tool and Invoices, which run elsewhere, sign the same person in: this server signs a request with
//             a key it made itself (rz-desk/pass.pem, never anywhere else), the tool checks it and answers with a sign-in link's token.
// What he does online waits in a queue until the Mac picks it up. Nothing here can run anything on the Mac.
// Files live in rz-desk/ above the web root, which the web cannot reach and the deploy never touches.
// Tested by tests/desk.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_rz.php';

const DESK_KEY = "-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEJqtD1y/wyu/aie7X3aj3E6xbh51a
XmiBGrtSAEaOWdszxpCrW67w5s7itf/J3tnHsGLvtCgmY38Gw3TLtgnrew==
-----END PUBLIC KEY-----"; // `node server.mjs pair` in the Desk folder prints it
const DESK_EMAIL = 'rihards@marketingaskola.lv'; // the same address as his other tools; the site's forms mail RZ_TO
const DESK_STAFF = 'https://vnnugijrjgdoeqjdngcq.supabase.co'; // the portrait stores; the key is the public one from their pages
const DESK_STAFF_KEY = 'sb_publishable_iaiFby4yk1b8ry2118sSJA_aGeK5Ghu';
const DESK_PASS = ['video' => DESK_STAFF . '/functions/v1/staff-pass', 'reset' => DESK_STAFF . '/functions/v1/staff-pass', 'invoices' => 'https://stonksms.lovable.app/api/public/staff-pass'];
const DESK_COOKIE = '__Host-desk';
const DESK_STAY = 90 * 86400;

umask(0077);
$dir = getenv('DESK_STORE') ?: dirname(__DIR__, 2) . '/rz-desk'; // every getenv() here is for the test only
if (!is_dir($dir)) mkdir($dir);

/** Read the state file, let $f change it, write it back. One request at a time. */
function desk_state(callable $f) {
  global $dir;
  $h = fopen("$dir/state.json", 'c+');
  flock($h, LOCK_EX);
  $s = json_decode((string) stream_get_contents($h), true) ?: [];
  $out = $f($s);
  rewind($h); ftruncate($h, 0); fwrite($h, json_encode($s)); fclose($h);
  return $out;
}
/** The headers a signed pass is sent with: the signature, and for the stores' own functions the public key their gateway asks for
 *  (a full deploy turns the gateway's check back on, 24 Dec 2026: without it every staff sign-in to the video tool was a 401). */
function desk_pass_headers(string $url, string $sig): array {
  return ['X-Pass-Sig: ' . base64_encode($sig), ...(str_starts_with($url, DESK_STAFF . '/') ? ['apikey: ' . DESK_STAFF_KEY] : [])];
}
/** Ask another server. Its status (0: no answer) and its JSON. */
function desk_ask(string $url, array $headers, string $body): array {
  if ($test = getenv('DESK_OTHERS')) $url = $test . preg_replace('#^https://[^/]+#', '', $url);
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_HTTPHEADER => ['Content-Type: application/json', ...$headers]]);
  $raw = curl_exec($ch);
  $j = is_string($raw) ? json_decode($raw, true) : null;
  return [$raw === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE), is_array($j) ? $j : []];
}
/** The key that signs the passes. Made here the first time it is needed; only its public half ever leaves. */
function desk_key(): OpenSSLAsymmetricKey {
  global $dir;
  return desk_state(function (array &$s) use ($dir) {
    if (!is_file("$dir/pass.pem")) {
      openssl_pkey_export(openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_RSA, 'private_key_bits' => 2048]), $pem);
      file_put_contents("$dir/pass.pem", $pem);
    }
    return openssl_pkey_get_private((string) file_get_contents("$dir/pass.pem"));
  });
}
function desk_cookie(string $token): void {
  setcookie(DESK_COOKIE, $token, ['expires' => $token === '' ? 1 : time() + DESK_STAY, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
}
/** Sign this device in. Rihards' devices are in `in` (posts.php reads that list too), everyone else's in `staff`. */
function desk_enter(array &$s, string $email): string {
  $token = bin2hex(random_bytes(32));
  $s['in'] = array_filter($s['in'] ?? [], fn($until) => $until > time());
  $s['staff'] = array_filter($s['staff'] ?? [], fn($a) => $a['until'] > time());
  if ($email === DESK_EMAIL) $s['in'][hash('sha256', $token)] = time() + DESK_STAY;
  else $s['staff'][hash('sha256', $token)] = ['until' => time() + DESK_STAY, 'email' => $email];
  return $token;
}
function desk_text($v, int $max): string {
  return is_string($v) ? trim(mb_substr($v, 0, $max)) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rz_reply(405, ['error' => 'POST only']);
$raw = (string) file_get_contents('php://input', false, null, 0, 3000001);

// --- the Mac ---
if (isset($_SERVER['HTTP_X_DESK_SIG'])) {
  $sig = (string) base64_decode((string) $_SERVER['HTTP_X_DESK_SIG'], true);
  if (strlen($raw) > 3000000 || openssl_verify($raw, $sig, getenv('DESK_PUBLIC_KEY') ?: DESK_KEY, OPENSSL_ALGO_SHA256) !== 1) rz_reply(403, ['error' => 'not signed by the Mac']);
  $d = json_decode($raw, true);
  if (!is_int($d['at'] ?? null) || !is_array($d['ack'] ?? null) || !is_array($d['data'] ?? null)) rz_reply(400, ['error' => 'Invalid copy']);
  $queue = desk_state(function (array &$s) use ($d, $raw, $dir) {
    // A recorded upload cannot be sent again: each one must be newer than the last, and from now.
    if (abs(microtime(true) * 1000 - $d['at']) > 600000 || $d['at'] <= ($s['at'] ?? 0)) return null;
    $s['at'] = $d['at'];
    $s['queue'] = array_values(array_filter($s['queue'] ?? [], fn($a) => !in_array($a['id'], $d['ack'], true)));
    file_put_contents("$dir/mac.tmp", $raw); rename("$dir/mac.tmp", "$dir/mac.json");
    return $s['queue'];
  });
  $queue === null ? rz_reply(409, ['error' => 'an old copy, or the clock on the Mac is wrong']) : rz_reply(200, ['queue' => $queue]);
}

// --- the page ---
// SameSite=Strict already keeps other sites out; the Origin check says it twice.
$from = parse_url((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
if (($from['host'] ?? '') . (isset($from['port']) ? ':' . $from['port'] : '') !== ($_SERVER['HTTP_HOST'] ?? '-')) rz_reply(403, ['error' => 'wrong site']);
$d = strlen($raw) <= 200000 ? json_decode($raw, true) : null;
if (!is_array($d)) rz_reply(400, ['error' => 'Invalid JSON']);
$do = $d['do'] ?? '';

if ($do === 'code') {
  // ponytail: someone who knows the address can use up the 5 codes an hour. Add a limit per visitor if that ever happens.
  if (hash_equals(DESK_EMAIL, strtolower(rz_str($d, 'email')))) {
    $code = desk_state(function (array &$s) {
      $s['sent'] = array_values(array_filter($s['sent'] ?? [], fn($t) => $t > time() - 3600));
      if (count($s['sent']) >= 5) return '';
      $s['sent'][] = time();
      $code = sprintf('%08d', random_int(0, 99999999));
      $s['code'] = ['hash' => hash('sha256', $code), 'until' => time() + 600, 'tries' => 0];
      return $code;
    });
    if ($code === '') rz_reply(429, ['error' => 'Five codes went out this hour already. Use the newest one, or try again later.']);
    $nice = substr($code, 0, 4) . ' ' . substr($code, 4);
    if (!rz_mail("$nice is your sign-in code", 'Your sign-in code for rihardszeila.com/tools', ['Code' => $nice, 'Works for' => '10 minutes'], RZ_SENDER, 'If you did not ask for it, you can ignore this email.', DESK_EMAIL)) rz_reply(502, ['error' => 'The email could not be sent. Try again in a minute.']);
  }
  rz_reply(200, ['ok' => true]);
}

if ($do === 'password') {
  $email = strtolower(rz_str($d, 'email')); $pass = is_string($d['password'] ?? null) ? $d['password'] : '';
  // Supabase holds the password and limits the tries. Its answer says who it is; the session it opens is not used.
  [$status, $j] = $email === '' || $pass === '' ? [400, []] : desk_ask(DESK_STAFF . '/auth/v1/token?grant_type=password', ['apikey: ' . DESK_STAFF_KEY], (string) json_encode(['email' => $email, 'password' => $pass]));
  if ($status === 429) rz_reply(429, ['error' => 'Too many tries. Wait a few minutes.']);
  if ($status >= 400 && $status < 500) rz_reply(401, ['error' => 'Wrong email or password.']);
  $who = strtolower(rz_str(is_array($j['user'] ?? null) ? $j['user'] : [], 'email'));
  if ($status !== 200 || $who === '') rz_reply(502, ['error' => 'The password could not be checked. Try again in a minute.']);
  desk_cookie(desk_state(function (array &$s) use ($who) { return desk_enter($s, $who); }));
  rz_reply(200, ['owner' => $who === DESK_EMAIL]);
}

if ($do === 'login') {
  $code = (string) preg_replace('/\D/', '', rz_str($d, 'code'));
  $token = desk_state(function (array &$s) use ($code) {
    $c = $s['code'] ?? null;
    if (!$c || $c['until'] < time() || $c['tries'] >= 5) return '';
    $s['code']['tries']++;
    if (!hash_equals($c['hash'], hash('sha256', $code))) return '';
    unset($s['code']);
    return desk_enter($s, DESK_EMAIL);
  });
  if ($token === '') rz_reply(401, ['error' => 'That code is wrong or too old. Ask for a new one.']);
  desk_cookie($token);
  rz_reply(200, ['owner' => true]);
}

if ($do === 'forgot') {
  // Anyone may ask, and every address gets the same answer: only an active member of the stores' staff gets a mail, which `staff-pass`
  // decides. 10 asks an hour per visitor and 3 per address, counted for every address, so the limit says nothing either.
  $email = strtolower(rz_str($d, 'email'));
  if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) rz_reply(400, ['error' => 'Type your email address.']);
  $keys = ['ip' => hash('sha256', 'forgot:' . ($_SERVER['REMOTE_ADDR'] ?? '')), 'to' => hash('sha256', 'forgot:' . $email)];
  $ok = desk_state(function (array &$s) use ($keys) {
    $f = $s['forgot'] ?? [];
    foreach ($f as $k => $list) foreach ($list as $h => $times) { $f[$k][$h] = array_values(array_filter($times, fn($t) => $t > time() - 3600)); if (!$f[$k][$h]) unset($f[$k][$h]); }
    $s['forgot'] = $f;
    if (count($f['ip'][$keys['ip']] ?? []) >= 10 || count($f['to'][$keys['to']] ?? []) >= 3) return false;
    $s['forgot']['ip'][$keys['ip']][] = time(); $s['forgot']['to'][$keys['to']][] = time();
    return true;
  });
  if (!$ok) rz_reply(429, ['error' => 'Too many tries. Wait an hour and try again.']);
  $body = (string) json_encode(['app' => 'reset', 'email' => $email, 'at' => (int) (microtime(true) * 1000)]);
  openssl_sign($body, $sig, desk_key(), OPENSSL_ALGO_SHA256);
  [$status, $j] = desk_ask(DESK_PASS['reset'], desk_pass_headers(DESK_PASS['reset'], $sig), $body);
  $hash = $status === 200 ? rz_str($j, 'token_hash') : '';
  if ($hash !== '') {
    $link = 'https://rihardszeila.com/tools/password?token_hash=' . rawurlencode($hash);
    if (!rz_mail('Choose a new password for rihardszeila.com/tools', 'Choose a new password', ['Open this link' => $link, 'Works' => 'once'], RZ_SENDER, 'If you did not ask for it, ignore this email: your password stays as it is.', $email)) error_log('tools: the reset mail was refused');
  } elseif ($status !== 403) error_log("tools: no reset link, staff-pass answered $status");
  rz_reply(200, ['ok' => true]);
}

if ($do === 'key') rz_reply(200, ['key' => openssl_pkey_get_details(desk_key())['key']]); // the public half, to paste into the tools

$token = (string) ($_COOKIE[DESK_COOKIE] ?? ''); $me = hash('sha256', $token);
[$email, $renewed] = desk_state(function (array &$s) use ($me) {
  $mine = isset($s['in'][$me]); $until = $mine ? $s['in'][$me] : ($s['staff'][$me]['until'] ?? 0);
  if ($until <= time()) return ['', false];
  $email = $mine ? DESK_EMAIL : $s['staff'][$me]['email'];
  if ($until > time() + DESK_STAY - 86400) return [$email, false];
  if ($mine) $s['in'][$me] = time() + DESK_STAY; else $s['staff'][$me]['until'] = time() + DESK_STAY;
  return [$email, true];
});
if ($email === '') rz_reply(401, ['error' => 'Sign in first']);
if ($renewed) desk_cookie($token);
$owner = $email === DESK_EMAIL;

if ($do === 'me') rz_reply(200, ['owner' => $owner]);

if ($do === 'logout' && (!$owner || ($d['here'] ?? false) === true)) { // this device only
  desk_state(function (array &$s) use ($me) { unset($s['in'][$me], $s['staff'][$me]); });
  desk_cookie('');
  rz_reply(200, ['ok' => true]);
}

if ($do === 'pass' && ($owner || ($d['app'] ?? '') === 'video')) {
  $app = rz_str($d, 'app');
  if (!isset(DESK_PASS[$app])) rz_reply(400, ['error' => 'Unknown tool']);
  $body = (string) json_encode(['app' => $app, 'email' => $email, 'at' => (int) (microtime(true) * 1000)]);
  openssl_sign($body, $sig, desk_key(), OPENSSL_ALGO_SHA256);
  [$status, $j] = desk_ask(DESK_PASS[$app], desk_pass_headers(DESK_PASS[$app], $sig), $body);
  if ($status === 200 && rz_str($j, 'token_hash') !== '') rz_reply(200, ['token_hash' => rz_str($j, 'token_hash')]);
  error_log("tools: no pass for $app, it answered $status");
  rz_reply(502, ['error' => 'The tool did not let this sign-in through.']);
}

// Everything below is Rihards' own.
if (!$owner) rz_reply(401, ['error' => 'Sign in first']);

if ($do === 'data') {
  $queue = desk_state(fn(array &$s) => $s['queue'] ?? []);
  $mac = is_file("$dir/mac.json") ? file_get_contents("$dir/mac.json") : 'null';
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo '{"queue":', json_encode($queue), ',"mac":', $mac, '}';
  exit;
}

if ($do === 'logout') { // every device, so a lost phone is one tap from any other one
  desk_state(function (array &$s) { $s['in'] = []; });
  desk_cookie('');
  rz_reply(200, ['ok' => true]);
}

$act = null;
if ($do === 'note' && ($text = desk_text($d['text'] ?? '', 2000)) !== '') $act = ['text' => $text];
if ($do === 'hide' && in_array($d['days'] ?? null, [-1, 0, 1, 7], true)) {
  $keys = array_values((array) ($d['key'] ?? []));
  if ($keys && count($keys) <= 500 && !array_filter($keys, fn($k) => !is_string($k) || strlen($k) > 400 || !preg_match('/^(ask|note|digest|gone):/', $k))) $act = ['key' => $keys, 'days' => $d['days']];
}
if (!$act) rz_reply(400, ['error' => 'Invalid action']);
$ok = desk_state(function (array &$s) use ($do, $act) {
  if (count($s['queue'] ?? []) >= 500) return false;
  $s['queue'][] = ['id' => bin2hex(random_bytes(16)), 'at' => (int) (microtime(true) * 1000), 'do' => $do] + $act;
  return true;
});
$ok ? rz_reply(200, ['ok' => true]) : rz_reply(429, ['error' => 'Too much is waiting for the Mac. Open Desk there first.']);
