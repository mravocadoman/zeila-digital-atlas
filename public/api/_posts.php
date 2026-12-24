<?php
// The posting calendar in Notion, for Post Desk (posts.php) and its connector for Claude (mcp.php).
// NOTION_TOKEN is a GitHub Actions secret that the deploy writes to rz-secrets.json.
// .htaccess refuses to serve anything under /api/_, so this file is never a page.
declare(strict_types=1);
require __DIR__ . '/_rz.php';

// The calendar is a view of the whole "Notes & Documents" database: its rows with a Day Type. The rest of that
// database is private notes, so every read and write checks the row first (posts_page_or_404).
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

/** What went wrong, as a status and a short code: posts.php answers with both, mcp.php puts the code in words. */
class PostsError extends RuntimeException {
  public function __construct(public readonly int $status, string $code) { parent::__construct($code); }
}

/** One Notion call. Anything but a 2xx is a PostsError. */
function notion(string $method, string $path, ?array $body = null): array {
  $token = getenv('RZ_NOTION_TOKEN'); // the two getenv() are for the test only
  if ($token === false) $token = rz_secret('NOTION_TOKEN');
  if ($token === '') throw new PostsError(503, 'not_connected');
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
  if ($status === 400 && str_ends_with($path, '/markdown')) throw new PostsError(409, 'changed');
  if ($status === 404) throw new PostsError(404, 'not_found');
  if ($status === 401) throw new PostsError(503, 'not_connected');
  if ($status >= 400 && $status < 500 && $status !== 429) throw new PostsError(502, 'refused');
  throw new PostsError(503, 'busy');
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

/** The Notion page behind a row's url, once Notion confirms it is a row of the calendar. */
function posts_page_or_404(string $url): array {
  if (!preg_match('/([0-9a-f]{32})$/', $url, $m)) throw new PostsError(400, 'Invalid url');
  $page = notion('GET', "/v1/pages/$m[1]");
  if (str_replace('-', '', $page['parent']['data_source_id'] ?? '') !== str_replace('-', '', POSTS_SOURCE) || empty($page['properties']['Day Type']['select'])) throw new PostsError(404, 'not_found');
  return $page;
}
function posts_id(array $page): string { return str_replace('-', '', $page['id']); }

/** Every post that has not gone out, by date. */
function posts_list(): array {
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
  return $rows;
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

// --- the text of a post, for mcp.php. The same rules as public/tools/posts/core.js; tests/connect.test.mjs holds the two together. ---
const POSTS_SECTIONS = ['FINAL POST', 'FIRST COMMENT', 'FINAL POST LV', 'FIRST COMMENT LV'];

/** trim() as JavaScript does it: a no-break space counts as space. The `u` on the patterns below is there for the same reason. */
function posts_trim(string $s): string { return preg_replace('/^\s+|\s+\z/u', '', $s); }
/** A page's "=== FINAL POST ===" sections, exactly as Notion returned them. */
function posts_sections(string $text): array {
  if (preg_match('/<content>([\s\S]*?)<\/content>/', $text, $m)) $text = $m[1];
  preg_match_all('/^=== (.+?) ===\s*$/mu', $text, $heads, PREG_OFFSET_CAPTURE);
  $out = [];
  foreach ($heads[0] as $i => [$line, $at]) {
    $from = $at + strlen($line);
    $out[strtoupper(posts_trim($heads[1][$i][0]))] = posts_trim(substr($text, $from, ($heads[0][$i + 1][1] ?? strlen($text)) - $from));
  }
  return $out;
}
/** Notion's Markdown as the post itself. */
function posts_plain(string $s): string {
  $s = preg_replace(['/(?<!\\\\)<br\s*\/?>|\\\\\n/u', '/^<p\s*\/>$/mu', '/\\\\([\\\\`*_{}\[\]()#+\-.!$|~<>])/'], ["\n", '', '$1'], "$s\n"); // a section always ends in a new line
  return posts_trim(preg_replace('/\n{3,}/', "\n\n", $s));
}
/** The way back: nothing in the post may turn into formatting, lines of one paragraph stay together, a list keeps its lines. */
function posts_markdown(string $s): string {
  $s = preg_replace(['/[\\\\$*_`~|<>\[\]]/', '/^(\s*[0-9]+)\.(?=\s)/mu', '/^(\s*)([#+])/mu'], ['\\\\$0', '$1\\.', '$1\\\\$2'], $s);
  return implode("\n\n", array_map(function (string $para): string {
    $lines = explode("\n", $para);
    $item = fn(string $l) => (int) preg_match('/^\s*- /u', $l);
    $out = $lines[0];
    for ($i = 1; $i < count($lines); $i++) $out .= ["<br />", "\n\n", "\n"][$item($lines[$i]) + $item($lines[$i - 1])] . $lines[$i];
    return $out;
  }, preg_split('/\n\s*\n/u', $s)));
}
/** "B1 · Thu 29 Oct · Title": the name keeps in step with the date when it carries one. */
function posts_rename(string $name, string $date): string {
  $day = gmdate('D j M', strtotime("$date UTC"));
  return preg_replace_callback('/^(.*? · )(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)( · )/u', fn($m) => $m[1] . $day . $m[2], $name);
}
