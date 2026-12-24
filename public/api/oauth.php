<?php
// Lets Claude into the Post Desk connector (mcp.php): a small OAuth server for one person and one client.
//   Claude    finds this file through the two /.well-known addresses (.htaccess), then sends Rihards to /tools/posts/connect.
//   Rihards   says yes there, with the sign-in of the internal tools. Only their own devices count, never staff.
//   A login   may only ever be sent to Claude's own address or to Claude Code on this computer. Anybody can register a client
//             called "Claude", so nothing here goes by the name, and registering keeps nothing.
// rz-desk/connect.json (above the web root) holds the hashes of what was given out. Tested by tests/connect.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_posts.php';

const CONNECT_CLIENT = 'claude'; // ponytail: the same id for everyone who registers; the address and PKCE are what bind a login
const CONNECT_HOUR = 3600;
const CONNECT_STAY = 90 * 86400; // since it was last used, like a signed-in device

$site = getenv('RZ_SITE') ?: 'https://rihardszeila.com'; // the getenv() is for the tests only
$resource = "$site/api/mcp.php";

/** Who a login would be sent to, or '' when it is not Claude. */
function connect_who($uri): string {
  if (!is_string($uri)) return '';
  if (in_array($uri, ['https://claude.ai/api/mcp/auth_callback', 'https://claude.com/api/mcp/auth_callback'], true)) return 'Claude';
  return preg_match('#^http://(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?/callback\z#', $uri) ? 'Claude Code on this computer' : '';
}
/** A fresh pair of tokens for connection $id. Each is "<id>.<secret>"; the file keeps the secrets' hashes. */
function connect_tokens(array &$s, string $id, string $before = ''): array {
  [$access, $refresh] = [bin2hex(random_bytes(32)), bin2hex(random_bytes(32))];
  $s['grants'][$id] = ['access' => hash('sha256', $access), 'access_until' => time() + CONNECT_HOUR, 'refresh' => hash('sha256', $refresh), 'before' => $before, 'swapped' => time(), 'until' => time() + CONNECT_STAY];
  return ['access_token' => "$id.$access", 'token_type' => 'Bearer', 'expires_in' => CONNECT_HOUR, 'refresh_token' => "$id.$refresh"];
}
function connect_tidy(array &$s): void {
  foreach (['codes', 'grants'] as $k) $s[$k] = array_filter($s[$k] ?? [], fn($x) => $x['until'] > time());
}

$do = is_string($_GET['do'] ?? null) ? $_GET['do'] : '';

if ($do === 'protected-resource') rz_reply(200, ['resource' => $resource, 'authorization_servers' => [$site], 'bearer_methods_supported' => ['header'], 'resource_name' => 'Post Desk']);
if ($do === 'authorization-server') rz_reply(200, [
  'issuer' => $site,
  'authorization_endpoint' => "$site/tools/posts/connect",
  'token_endpoint' => "$site/api/oauth.php?do=token",
  'registration_endpoint' => "$site/api/oauth.php?do=register",
  'response_types_supported' => ['code'],
  'grant_types_supported' => ['authorization_code', 'refresh_token'],
  'code_challenge_methods_supported' => ['S256'],
  'token_endpoint_auth_methods_supported' => ['none'],
  'authorization_response_iss_parameter_supported' => true,
]);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rz_reply(405, ['error' => 'POST only']);

if ($do === 'token') {
  $in = fn(string $k): string => rz_str($_POST, $k);
  $refresh = $in('grant_type') === 'refresh_token';
  if (!$refresh && $in('grant_type') !== 'authorization_code') rz_reply(400, ['error' => 'unsupported_grant_type']);
  $out = rz_state('connect.json', function (array &$s) use ($in, $refresh) {
    connect_tidy($s);
    if ($refresh) {
      [$id, $secret] = explode('.', $in('refresh_token'), 2) + ['', ''];
      if (!isset($s['grants'][$id])) return null;
      $g = $s['grants'][$id]; $hash = hash('sha256', $secret);
      if (hash_equals($g['refresh'], $hash)) return connect_tokens($s, $id, $g['refresh']);
      // Asked twice at once, or the first answer got lost: for half a minute the token before it opens a second connection.
      if (hash_equals($g['before'], $hash) && $g['swapped'] > time() - 30) return connect_tokens($s, bin2hex(random_bytes(16)));
      unset($s['grants'][$id]); // a used or altered token: someone else may hold a copy, so this connection ends
      return null;
    }
    $c = $s['codes'][hash('sha256', $in('code'))] ?? null;
    unset($s['codes'][hash('sha256', $in('code'))]); // one try, right or wrong
    $challenge = rtrim(strtr(base64_encode(hash('sha256', $in('code_verifier'), true)), '+/', '-_'), '=');
    if (!$c || $in('client_id') !== CONNECT_CLIENT || $in('redirect_uri') !== $c['redirect_uri'] || !hash_equals($c['challenge'], $challenge)) return null;
    return connect_tokens($s, bin2hex(random_bytes(16)));
  });
  $out ? rz_reply(200, $out) : rz_reply(400, ['error' => 'invalid_grant']);
}

$d = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($d)) rz_reply(400, ['error' => 'Invalid JSON']);

if ($do === 'register') {
  $uris = $d['redirect_uris'] ?? null;
  if (!is_array($uris) || !$uris || count($uris) > 10 || array_filter($uris, fn($u) => connect_who($u) === '')) rz_reply(400, ['error' => 'invalid_redirect_uri', 'error_description' => 'This connector only works with Claude.']);
  rz_reply(201, ['client_id' => CONNECT_CLIENT, 'client_id_issued_at' => time(), 'client_name' => 'Claude', 'redirect_uris' => array_values($uris),
    'grant_types' => ['authorization_code', 'refresh_token'], 'response_types' => ['code'], 'token_endpoint_auth_method' => 'none']);
}

// --- the page /tools/posts/connect ---
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $site) rz_reply(403, ['error' => 'wrong site']);
if (!posts_signed_in()) rz_reply(401, ['error' => 'signed_out']);
$what = $d['do'] ?? '';

if ($what === 'disconnect') {
  rz_state('connect.json', function (array &$s) { $s = []; });
  rz_reply(200, ['connected' => false]);
}
$connected = rz_state('connect.json', function (array &$s) { connect_tidy($s); return (bool) $s['grants']; });
if ($what === 'check' && !isset($d['ask'])) rz_reply(200, ['connected' => $connected]);

$a = is_array($d['ask'] ?? null) ? $d['ask'] : [];
$back = $a['redirect_uri'] ?? null; $who = connect_who($back);
if ($who === '') rz_reply(400, ['error' => 'This request did not come from Claude, so it cannot be approved.']);
if (rz_str($a, 'response_type') !== 'code' || rz_str($a, 'client_id') !== CONNECT_CLIENT || rz_str($a, 'code_challenge_method') !== 'S256'
  || !preg_match('/^[A-Za-z0-9_-]{43}\z/', rz_str($a, 'code_challenge')) || !in_array(rz_str($a, 'resource'), ['', $resource], true)) rz_reply(400, ['error' => 'The request from Claude is incomplete. Start again from Claude.']);
$to = fn(array $with): string => $back . '?' . http_build_query($with + (rz_str($a, 'state') !== '' ? ['state' => $a['state']] : []) + ['iss' => $site]);

if ($what === 'check') rz_reply(200, ['who' => $who, 'connected' => $connected, 'no' => $to(['error' => 'access_denied'])]);
if ($what === 'approve') {
  $code = bin2hex(random_bytes(32));
  rz_state('connect.json', function (array &$s) use ($code, $back, $a) { $s['codes'][hash('sha256', $code)] = ['redirect_uri' => $back, 'challenge' => $a['code_challenge'], 'until' => time() + 300]; });
  rz_reply(200, ['to' => $to(['code' => $code])]);
}
rz_reply(400, ['error' => 'Invalid action']);
