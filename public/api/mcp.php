<?php
// The Post Desk connector: the posting calendar from any Claude chat (Rihards, 2026-12-24: "can you add mcp connector to this system").
// Claude signs in through oauth.php. It can list, read, edit and move posts that wait for a yes. Approving, removing and publishing
// stay buttons on /tools/posts, and an approved post is read only here: what Rihards said yes to is what goes out.
// MCP over plain HTTP: one JSON answer per POST, nothing kept between calls. Tested by tests/connect.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_posts.php';

const MCP_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const MCP_PAGE = 50;
const MCP_ABOUT = "Post Desk is Rihards' posting calendar: LinkedIn posts in English, and Mārketinga Skola posts in Latvian (their names start with \"MS\").
Find a post with list_posts, read it with read_post, then change it with edit_post or move_post.
Change only what was asked for and keep the rest word for word. Never add a fact, a number or an opinion that Rihards did not give.
Show the new text in the chat after an edit.
Approving, removing and publishing are done by Rihards at https://rihardszeila.com/tools/posts. An approved post cannot be changed here.";
const MCP_POST = ['type' => 'string', 'description' => 'The post: its address, as list_posts gives it.'];
const MCP_TOOLS = [
  ['name' => 'list_posts', 'title' => 'List posts', 'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
    'description' => 'The posts that have not gone out yet, by date: address, name, date, kind and whether they are approved. ' . MCP_PAGE . ' at a time; narrow it with the dates or the search when "more" is not 0.',
    'inputSchema' => ['type' => 'object', 'properties' => [
      'from' => ['type' => 'string', 'description' => 'First day, YYYY-MM-DD.'],
      'to' => ['type' => 'string', 'description' => 'Last day, YYYY-MM-DD.'],
      'search' => ['type' => 'string', 'description' => 'Words in the name.'],
    ]]],
  ['name' => 'read_post', 'title' => 'Read a post', 'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
    'description' => 'One post in full: the text of each section, its picture, carousel or video, the notes, and the version that edit_post asks for.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST], 'required' => ['post']]],
  ['name' => 'edit_post', 'title' => 'Edit a post', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => true, 'idempotentHint' => true, 'openWorldHint' => false],
    'description' => 'Replaces the whole text of one section of a post that is not approved yet. Read the post first and send the full new text, plain, as it should appear.',
    'inputSchema' => ['type' => 'object', 'properties' => [
      'post' => MCP_POST,
      'version' => ['type' => 'string', 'description' => 'The version read_post gave. The edit is refused if the post changed since.'],
      'section' => ['type' => 'string', 'enum' => POSTS_SECTIONS],
      'text' => ['type' => 'string', 'description' => 'The full new text of the section.'],
    ], 'required' => ['post', 'version', 'section', 'text']]],
  ['name' => 'move_post', 'title' => 'Move a post', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => true, 'openWorldHint' => false],
    'description' => 'Gives a post that is not approved yet another day. Posts go out Monday to Saturday. Other posts stay where they are, so check list_posts for one on that day already.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST, 'date' => ['type' => 'string', 'description' => 'The new day, YYYY-MM-DD.']], 'required' => ['post', 'date']]],
];

/** Something Claude can act on or tell the person. */
class McpRefusal extends RuntimeException {}

function mcp_date($v): string {
  if (!is_string($v) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)\z/', $v, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) throw new McpRefusal('That is not a date. Use YYYY-MM-DD.');
  return $v;
}
function mcp_approved(array $row): bool { return ($row['Approved'] ?? false) || ($row['Post Ready'] ?? false); }
/** The row, unless it is no longer Claude's to change. */
function mcp_open(array $page): array {
  $row = posts_row($page);
  if (!empty($row['Archived'])) throw new McpRefusal('This post was removed from the calendar, so it cannot be changed.');
  if (!empty($row['Content Generated']) || !empty($row['LV Posted'])) throw new McpRefusal('This post has already gone out, so it cannot be changed here.');
  if (mcp_approved($row)) throw new McpRefusal('This post is approved, so it cannot be changed here. Rihards can take the approval off at https://rihardszeila.com/tools/posts first.');
  return $row;
}
function mcp_brief(array $row): array {
  return ['post' => $row['url'], 'name' => $row['Name'] ?? '', 'date' => $row['date:Date:start'] ?? '', 'kind' => $row['Day Type'] ?? '', 'approved' => mcp_approved($row)];
}
function mcp_text(array $page): string {
  return notion('GET', '/v1/pages/' . posts_id($page) . '/markdown?markdown_version=v2')['markdown'] ?? '';
}
function mcp_post(array $row, string $text): array {
  $s = posts_sections($text);
  $link = fn(string $k): string => preg_match('/https?:\/\/[^\s)\]]+/', $s[$k] ?? '', $m) ? $m[0] : '';
  return mcp_brief($row) + ['version' => substr(hash('sha256', $text), 0, 16)]
    + ['text' => array_map(posts_plain(...), array_filter(array_intersect_key($s, array_flip(POSTS_SECTIONS)), fn($t) => $t !== ''))]
    + array_filter(['picture' => $link('IMAGE URL'), 'carousel' => $link('CAROUSEL URL'), 'video' => $link('VIDEO URL') ?: $link('GIF URL'), 'notes' => $row['Topic Angle'] ?? '']);
}

function mcp_call(string $name, array $in): array {
  $post = fn(): array => posts_page_or_404(rz_str($in, 'post'));
  if ($name === 'list_posts') {
    $from = isset($in['from']) ? mcp_date($in['from']) : ''; $to = isset($in['to']) ? mcp_date($in['to']) : '9999'; $words = mb_strtolower(rz_str($in, 'search'));
    $rows = array_values(array_filter(array_map(mcp_brief(...), array_filter(posts_list(), fn($r) => empty($r['LV Posted']) || !str_starts_with($r['Name'], 'MS · '))), fn($r) => ($from === '' || $r['date'] >= $from) && ($to === '9999' || ($r['date'] !== '' && $r['date'] <= $to)) && ($words === '' || str_contains(mb_strtolower($r['name']), $words))));
    return ['posts' => array_slice($rows, 0, MCP_PAGE), 'more' => max(0, count($rows) - MCP_PAGE)];
  }
  if ($name === 'read_post') { $page = $post(); return mcp_post(posts_row($page), mcp_text($page)); }
  if ($name === 'move_post') {
    $date = mcp_date($in['date'] ?? null);
    if (gmdate('w', strtotime("$date UTC")) === '0') throw new McpRefusal('That is a Sunday, and nothing goes out on a Sunday. Pick another day.');
    $page = $post(); $row = mcp_open($page);
    return mcp_brief(posts_row(notion('PATCH', '/v1/pages/' . posts_id($page), ['properties' => posts_props(['date:Date:start' => $date, 'Name' => posts_rename($row['Name'], $date)])])));
  }
  // edit_post
  $section = rz_str($in, 'section');
  if (!is_string($in['text'] ?? null)) throw new McpRefusal('Send the full new text of the section.');
  $new = posts_trim(preg_replace('/\r\n?|[\x{2028}\x{2029}]/u', "\n", $in['text'])); // the page counts all of these as a new line
  if (preg_match('/^[\s\x{200b}\x{feff}]*\z/u', $new)) throw new McpRefusal('The text is empty. Nothing was changed.');
  if (mb_strlen($new) > 10000) throw new McpRefusal('That text is too long. Nothing was changed.');
  if (preg_match('/^\s*===/mu', $new)) throw new McpRefusal('A line cannot start with "===": those lines divide the page into its sections. Nothing was changed.');
  $page = $post(); mcp_open($page); $text = mcp_text($page);
  $row = mcp_open($post()); // once more, as late as possible: it may have been approved meanwhile
  if (rz_str($in, 'version') === '') throw new McpRefusal('Use read_post first and send the version it gives.');
  if (mcp_post($row, $text)['version'] !== $in['version']) throw new McpRefusal('The post changed since it was read. Use read_post again, then make the edit on the new text.');
  $old = in_array($section, POSTS_SECTIONS, true) ? posts_sections($text)[$section] ?? '' : '';
  if ($old === '') throw new McpRefusal('This post has no section with that name to edit. read_post shows the ones it has.');
  if (substr_count($text, $old) > 1) throw new McpRefusal('These exact words are on the page more than once, so Notion cannot tell which to change. Rihards can change them in Notion.');
  if (posts_plain($old) === $new) return mcp_post($row, $text);
  $res = notion('PATCH', '/v1/pages/' . posts_id($page) . '/markdown', ['markdown_version' => 'v2', 'type' => 'update_content', 'update_content' => ['content_updates' => [['old_str' => $old, 'new_str' => posts_markdown($new)]]]]);
  return mcp_post($row, $res['markdown'] ?? '');
}

/** Whether the request carries a live access token. */
function mcp_let_in(string $bearer): bool {
  [$id, $secret] = explode('.', $bearer, 2) + ['', ''];
  $g = rz_state('connect.json', fn(array &$s) => $s['grants'][$id] ?? null);
  return $g && $g['access_until'] > time() && hash_equals($g['access'], hash('sha256', $secret));
}

$site = getenv('RZ_SITE') ?: 'https://rihardszeila.com'; // the getenv() is for the tests only
// Claude's servers send no Origin; a browser on another site would, and has no business here.
if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', ['', $site, 'https://claude.ai', 'https://claude.com'], true)) rz_reply(403, ['error' => 'wrong site']);
$bearer = preg_match('/^Bearer (\S+)$/i', (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ''), $m) ? $m[1] : '';
if ($bearer === '' || !mcp_let_in($bearer)) {
  header("WWW-Authenticate: Bearer resource_metadata=\"$site/.well-known/oauth-protected-resource/api/mcp.php\"" . ($bearer === '' ? '' : ', error="invalid_token"'));
  rz_reply(401, ['error' => 'unauthorized']);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); rz_reply(405, ['error' => 'POST only']); }

$q = json_decode((string) file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($q) || !is_string($q['method'] ?? null)) rz_reply(400, ['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Invalid request']]);
if (!isset($q['id'])) { http_response_code(202); exit; } // a notification
$answer = fn(array|object $result) => rz_reply(200, ['jsonrpc' => '2.0', 'id' => $q['id'], 'result' => $result]);
$fail = fn(int $code, string $message) => rz_reply(200, ['jsonrpc' => '2.0', 'id' => $q['id'], 'error' => ['code' => $code, 'message' => $message]]);
$p = is_array($q['params'] ?? null) ? $q['params'] : [];

switch ($q['method']) {
  case 'initialize':
    $v = $p['protocolVersion'] ?? '';
    $answer(['protocolVersion' => in_array($v, MCP_VERSIONS, true) ? $v : MCP_VERSIONS[0], 'capabilities' => ['tools' => (object) []], 'serverInfo' => ['name' => 'post-desk', 'title' => 'Post Desk', 'version' => '1.0.0'], 'instructions' => MCP_ABOUT]);
  case 'ping': $answer((object) []);
  case 'tools/list': $answer(['tools' => MCP_TOOLS]);
  case 'tools/call':
    if (!in_array($p['name'] ?? '', array_column(MCP_TOOLS, 'name'), true)) $fail(-32602, 'Unknown tool');
    try {
      $out = json_encode(mcp_call($p['name'], is_array($p['arguments'] ?? null) ? $p['arguments'] : []), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
      $answer(['content' => [['type' => 'text', 'text' => $out]]]);
    } catch (McpRefusal | PostsError $e) {
      $say = $e instanceof McpRefusal ? $e->getMessage() : match ($e->getMessage()) {
        'not_found', 'Invalid url' => 'That is not a post in the calendar. Use an address from list_posts.',
        'changed' => 'The post changed while it was being saved, so nothing was changed. Use read_post again.',
        'not_connected' => 'Post Desk cannot reach Notion: its key is missing or has expired. Rihards has to renew it.',
        'refused' => 'Notion refused this change. Nothing was changed.',
        default => 'Notion did not answer. Read the post before trying again, in case the change was saved.',
      };
      $answer(['content' => [['type' => 'text', 'text' => $say]], 'isError' => true]);
    }
}
$fail(-32601, 'Method not found');
