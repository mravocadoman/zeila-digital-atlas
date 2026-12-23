<?php
// Post Desk (/tools/posts): reads and edits the posting calendar in Notion. POST only, signed in only.
// The sign-in is Claude OS's (desk.php): same cookie, same rz-desk/state.json, which this file only reads.
// NOTION_TOKEN is a GitHub Actions secret that the deploy writes to rz-secrets.json. Tested by tests/posts.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_rz.php';

// The calendar is a view of the whole "Notes & Documents" database: its rows with a Day Type. The rest of that
// database is private notes, so every read and write checks the row first (posts_row_or_404).
const POSTS_SOURCE = 'b14ecaef-046f-833f-b2b2-07c21be05c13';
const POSTS_FIELDS = ['Name', 'Date', 'Day Type', 'Approved', 'Post Ready', 'Content Generated', 'LV Posted', 'EN only', 'Archived',
  'Jev score', 'Jev notes', 'Topic Angle', 'Goal', 'Format', 'Hook type', 'CTA'];

function posts_signed_in(): bool {
  $h = @fopen((getenv('DESK_STORE') ?: dirname(__DIR__, 2) . '/rz-desk') . '/state.json', 'r');
  if (!$h) return false;
  flock($h, LOCK_SH);
  $s = json_decode((string) stream_get_contents($h), true);
  fclose($h);
  return ($s['in'][hash('sha256', (string) ($_COOKIE['__Host-desk'] ?? ''))] ?? 0) > time();
}

/** One Notion call. Anything but a 2xx ends the request with a short code the page knows how to explain. */
function notion(string $method, string $path, ?array $body = null): array {
  $token = getenv('RZ_NOTION_TOKEN'); // the two getenv() are for the test only
  if ($token === false) $token = rz_secret('NOTION_TOKEN');
  if ($token === '') rz_reply(503, ['error' => 'not_connected']);
  $ch = curl_init((getenv('RZ_NOTION_URL') ?: 'https://api.notion.com') . $path);
  curl_setopt_array($ch, [
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_HTTPHEADER => ["Authorization: Bearer $token", 'Notion-Version: 2026-12-01', 'Content-Type: application/json'],
  ]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  $raw = curl_exec($ch);
  $status = $raw === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  $j = is_string($raw) ? json_decode($raw, true) : null;
  if ($status >= 200 && $status < 300 && is_array($j)) return $j;
  error_log("post desk: notion $method $path answered $status " . ($j['code'] ?? ''));
  if ($status === 400 && str_ends_with($path, '/markdown')) rz_reply(409, ['error' => 'changed']);
  if ($status === 404) rz_reply(404, ['error' => 'not_found']);
  if ($status === 401) rz_reply(503, ['error' => 'not_connected']);
  if ($status >= 400 && $status < 500 && $status !== 429) rz_reply(502, ['error' => 'refused']);
  rz_reply(503, ['error' => 'busy']);
}

/** A Notion page as the flat row core.js reads. */
function posts_row(array $page): array {
  $r = ['url' => 'https://app.notion.com/p/' . str_replace('-', '', $page['id'])];
  foreach (POSTS_FIELDS as $k) {
    $p = $page['properties'][$k] ?? [];
    $v = $p[$p['type'] ?? ''] ?? null;
    match ($p['type'] ?? '') {
      'title', 'rich_text' => $r[$k] = implode('', array_column((array) $v, 'plain_text')),
      'select' => $r[$k] = $v['name'] ?? '',
      'date' => $r["date:$k:start"] = substr($v['start'] ?? '', 0, 10),
      '' => null,
      default => $r[$k] = $v,
    };
  }
  return $r;
}

/** The page id from a row's url, once Notion confirms the page is a row of the calendar. */
function posts_id_or_404(array $d): string {
  if (!preg_match('/([0-9a-f]{32})$/', rz_str($d, 'url'), $m)) rz_reply(400, ['error' => 'Invalid url']);
  $page = notion('GET', "/v1/pages/$m[1]");
  if (str_replace('-', '', $page['parent']['data_source_id'] ?? '') !== str_replace('-', '', POSTS_SOURCE) || empty($page['properties']['Day Type']['select'])) rz_reply(404, ['error' => 'not_found']);
  return $m[1];
}

/** What Post Desk may write: the three boxes, the date and the name. Null for anything else. */
function posts_props($in): ?array {
  $out = [];
  foreach (is_array($in) ? $in : [] as $k => $v) {
    if (in_array($k, ['Approved', 'Post Ready', 'Archived'], true) && in_array($v, ['__YES__', '__NO__'], true)) $out[$k] = ['checkbox' => $v === '__YES__'];
    elseif ($k === 'date:Date:start' && is_string($v) && preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $v, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1])) $out['Date'] = ['date' => ['start' => $v]];
    elseif ($k === 'date:Date:is_datetime') continue;
    elseif ($k === 'Name' && is_string($v) && trim($v) !== '' && mb_strlen($v) <= 2000) $out['Name'] = ['title' => [['text' => ['content' => $v]]]];
    else return null;
  }
  return $out ?: null;
}

/** One to four search-and-replace edits of a page's text. Null when malformed. */
function posts_updates($in): ?array {
  if (!is_array($in) || !array_is_list($in) || !$in || count($in) > 4) return null;
  foreach ($in as $u) if (!is_string($u['old_str'] ?? null) || $u['old_str'] === '' || !is_string($u['new_str'] ?? null)) return null;
  return array_map(fn($u) => ['old_str' => $u['old_str'], 'new_str' => $u['new_str']], $in);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rz_reply(405, ['error' => 'POST only']);
$from = parse_url((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
if (($from['host'] ?? '') . (isset($from['port']) ? ':' . $from['port'] : '') !== ($_SERVER['HTTP_HOST'] ?? '-')) rz_reply(403, ['error' => 'wrong site']);
if (!posts_signed_in()) rz_reply(401, ['error' => 'signed_out']);
$d = json_decode((string) file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($d)) rz_reply(400, ['error' => 'Invalid JSON']);

switch ($d['do'] ?? '') {
  case 'list':
    $rows = []; $cursor = null;
    $path = '/v1/data_sources/' . POSTS_SOURCE . '/query?' . implode('&', array_map(fn($f) => 'filter_properties=' . rawurlencode($f), POSTS_FIELDS));
    do {
      $res = notion('POST', $path, array_filter([
        'filter' => ['and' => [
          ['property' => 'Day Type', 'select' => ['is_not_empty' => true]],
          ['property' => 'Archived', 'checkbox' => ['equals' => false]],
          ['property' => 'Content Generated', 'checkbox' => ['equals' => false]],
        ]],
        'sorts' => [['property' => 'Date', 'direction' => 'ascending']],
        'page_size' => 100,
        'start_cursor' => $cursor,
      ]));
      foreach ($res['results'] ?? [] as $page) $rows[] = posts_row($page);
      $cursor = $res['next_cursor'] ?? null;
    } while ($cursor && count($rows) < 500);
    rz_reply(200, ['rows' => $rows]);

  case 'page':
    $id = posts_id_or_404($d);
    rz_reply(200, ['text' => notion('GET', "/v1/pages/$id/markdown?markdown_version=v2")['markdown'] ?? '']);

  case 'props':
    $props = posts_props($d['props'] ?? null) ?? rz_reply(400, ['error' => 'Invalid props']);
    $id = posts_id_or_404($d);
    rz_reply(200, ['row' => posts_row(notion('PATCH', "/v1/pages/$id", ['properties' => $props]))]);

  case 'text':
    $updates = posts_updates($d['updates'] ?? null) ?? rz_reply(400, ['error' => 'Invalid updates']);
    $id = posts_id_or_404($d);
    $res = notion('PATCH', "/v1/pages/$id/markdown", ['markdown_version' => 'v2', 'type' => 'update_content', 'update_content' => ['content_updates' => $updates]]);
    rz_reply(200, ['text' => $res['markdown'] ?? '', 'partial' => !empty($res['warnings'])]);
}
rz_reply(400, ['error' => 'Invalid action']);
