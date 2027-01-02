<?php
// The Post Desk connector: the posts from any Claude chat (Rihards, 2026-12-24: "can you add mcp connector to this system").
// Claude signs in through oauth.php. It can list, read, write, edit and move posts that wait for a yes, bring a picture, and read what Rihards
// said about them. Approving, deleting and publishing stay buttons on /tools/posts, and an approved post is read only here: what Rihards said
// yes to is what goes out.
// MCP over plain HTTP: one JSON answer per POST, nothing kept between calls. Tested by tests/connect.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_posts.php';

const MCP_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const MCP_PAGE = 50;
const MCP_SAID = 10; // each brings up to three whole texts
const MCP_ABOUT = "Post Desk holds Rihards' social posts and ideas: their own posts (account \"me\": LinkedIn, Facebook, X, Threads) and Mārketinga Skola's in Latvian (account \"ms\": Facebook, Instagram, LinkedIn).
Find a post with list_posts, read it with read_post, then change it with edit_post or move_post. create_post adds a draft or an idea.
Change only what was asked for and keep the rest word for word. Never add a fact, a number or an opinion that Rihards did not give.
Show the new text in the chat after an edit.
\"feedback\" in read_post is what Rihards said about that post. Where \"open\" is true, they are waiting for Claude to change it: a new text with edit_post answers what they said about the text, a new picture what they said about the picture. Read all of it with list_feedback before writing new posts.
What Rihards says about a post in this chat goes in first with save_feedback, word for word, and then you make the edit: the next posts learn from it.
A picture, PDF or mp4 from this computer goes in with upload_link.
Approving, deleting and publishing are done by Rihards at https://rihardszeila.com/tools/posts. An approved post cannot be changed here.";
const MCP_POST = ['type' => 'string', 'description' => 'The post: its id, as list_posts gives it.'];
const MCP_DAY = ['type' => 'string', 'description' => 'The day, YYYY-MM-DD. Empty for no day yet.'];
const MCP_TIME = ['type' => 'string', 'description' => 'The time in Riga, HH:MM. 09:00 unless asked for another.'];
const MCP_ASKED = ['type' => 'boolean', 'description' => 'True only when Rihards named this day for this post themself. Without it a LinkedIn post of Rihards gets a day only once its notes say "REVIEWER <date>: PASS".'];
const MCP_LINES = ['type' => 'array', 'items' => ['type' => 'string']];
const MCP_FIELDS = [
  'title' => ['type' => 'string', 'description' => 'A name for the list. Never published.'],
  'text' => ['type' => 'string', 'description' => 'The full text, plain, as it should appear. It goes to every network that has no version of its own.'],
  'x' => MCP_LINES + ['description' => 'The posts of a thread for X, each at most 280 characters. Leave it out, or send [], to have the text split by itself.'],
  'threads' => MCP_LINES + ['description' => 'The same for Threads, each at most 500 characters.'],
  'comment' => ['type' => 'string', 'description' => 'The first comment on LinkedIn and Facebook, for a link for example.'],
  'keyword' => ['type' => 'string', 'description' => 'Mārketinga Skola ("ms") only: the word people comment to get a guide, for example META. The text has to ask for it.'],
  'guide' => ['type' => 'string', 'description' => 'Mārketinga Skola ("ms") only: the https address of that guide. Whoever comments the keyword gets it in a private message on Facebook and Instagram, and as a public reply on LinkedIn.'],
  'media' => MCP_LINES + ['description' => 'Public https addresses of its pictures, video or PDF, in order. X takes the first 4.'],
  'networks' => ['type' => 'array', 'items' => ['type' => 'string', 'enum' => ['linkedin', 'facebook', 'x', 'threads', 'instagram']], 'description' => 'Where it goes. All of the account\'s networks unless asked otherwise.'],
  'notes' => ['type' => 'string', 'description' => 'Notes for Rihards. Never published.'],
  'kind' => ['type' => 'string', 'enum' => ['post', 'idea']],
];
const MCP_TOOLS = [
  ['name' => 'list_posts', 'title' => 'List posts', 'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
    'description' => 'The posts by date, those without a day last: id, title, day, account and whether they are approved. ' . MCP_PAGE . ' at a time; narrow it with the dates or the search when "more" is not 0.',
    'inputSchema' => ['type' => 'object', 'properties' => [
      'show' => ['type' => 'string', 'enum' => ['upcoming', 'ideas', 'published', 'deleted'], 'description' => 'Which posts. Upcoming when left out.'],
      'from' => ['type' => 'string', 'description' => 'First day, YYYY-MM-DD.'],
      'to' => ['type' => 'string', 'description' => 'Last day, YYYY-MM-DD.'],
      'search' => ['type' => 'string', 'description' => 'Words in the title or the text.'],
    ]]],
  ['name' => 'read_post', 'title' => 'Read a post', 'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
    'description' => 'One post in full, with the version that edit_post asks for. x_automatic and threads_automatic are the threads the text would be split into.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST], 'required' => ['post']]],
  ['name' => 'create_post', 'title' => 'Add a post or an idea', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => false, 'openWorldHint' => false],
    'description' => 'Adds a draft, or an idea with kind "idea". It never goes out by itself: Rihards approves it on the page.',
    'inputSchema' => ['type' => 'object', 'properties' => MCP_FIELDS + ['date' => MCP_DAY, 'time' => MCP_TIME, 'asked' => MCP_ASKED, 'account' => ['type' => 'string', 'enum' => ['me', 'ms'], 'description' => 'Whose post: Rihards ("me") or Mārketinga Skola ("ms"). "me" when left out.']]]],
  ['name' => 'edit_post', 'title' => 'Edit a post', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => true, 'idempotentHint' => true, 'openWorldHint' => false],
    'description' => 'Changes a post that is not approved yet. Read it first. Send only what changes; each part sent replaces the whole of the old one.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST, 'version' => ['type' => 'integer', 'description' => 'The version read_post gave. The edit is refused if the post changed since.']] + MCP_FIELDS, 'required' => ['post', 'version']]],
  ['name' => 'move_post', 'title' => 'Move a post', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => true, 'openWorldHint' => false],
    'description' => 'Gives a post that is not approved yet another day, another time, or no day. Other posts stay where they are, so check list_posts for one on that day already.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST, 'date' => MCP_DAY, 'time' => MCP_TIME, 'asked' => MCP_ASKED], 'required' => ['post', 'date']]],
  ['name' => 'save_feedback', 'title' => 'Keep what Rihards said about a post', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => false, 'openWorldHint' => false],
    'description' => 'Keeps what Rihards said about a post in this chat, so that the next posts learn from it. Before an edit they ask for: about "text" or "picture", and the edit then answers it. An opinion with nothing to change, also about a post that is out or deleted: "note". Only their own words, never yours or a summary, and not what read_post shows under "feedback" already.',
    'inputSchema' => ['type' => 'object', 'properties' => ['post' => MCP_POST, 'about' => ['type' => 'string', 'enum' => ['text', 'picture', 'note']], 'said' => ['type' => 'string', 'description' => 'Their words, exactly as they typed them.']], 'required' => ['post', 'about', 'said']]],
  ['name' => 'list_feedback', 'title' => 'What Rihards said about the posts', 'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
    'description' => 'What Rihards said about the posts, newest first, to learn from: their words ("said"), the text or the pictures they were about ("before"), what Claude made of it ("after"), and how it stands today if that is different again. "thrown_out" names the posts that were deleted for good: never suggest those again. ' . MCP_SAID . ' at a time.',
    'inputSchema' => ['type' => 'object', 'properties' => [
      'since' => ['type' => 'string', 'description' => 'First day, YYYY-MM-DD. Everything when left out.'],
      'skip' => ['type' => 'integer', 'description' => 'How many to leave out, to read on when "more" is not 0.'],
    ]]],
  ['name' => 'upload_link', 'title' => 'Get a link to upload a picture', 'annotations' => ['readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => false, 'openWorldHint' => false],
    'description' => 'An address that takes one JPG, PNG, GIF, PDF or mp4 from this computer, once, within 15 minutes: curl -F file=@picture.png "<upload>". It answers with the public address of the file, which then goes into the media of a post with edit_post.',
    'inputSchema' => ['type' => 'object']],
];

/** Something Claude can act on or tell the person. */
class McpRefusal extends RuntimeException {}

function mcp_shelf(array $p): string { return $p['trashed'] ? 'deleted' : ($p['kind'] === 'idea' ? 'ideas' : ($p['sent'] ? 'published' : 'upcoming')); }
function mcp_brief(array $p): array {
  $live = array_filter(array_map(fn($e) => $e['url'] ?? '', $p['zernio']));
  return ['post' => $p['id'], 'title' => $p['title'], 'date' => $p['date'], 'time' => $p['time'], 'account' => $p['account'], 'kind' => $p['kind'], 'approved' => $p['approved'], 'link' => "https://rihardszeila.com/tools/posts#$p[id]"] + ($live ? ['live' => $live] : []);
}
function mcp_post(array $p): array {
  $own = fn(string $net): array => $p[$net] ? [$net => $p[$net]] : ["{$net}_automatic" => posts_parts($p, $net)];
  $said = array_map(fn($s) => ['about' => $s['about'], 'said' => $s['say'], 'open' => $s['about'] !== 'note' && $s['now'] === null], $p['said']);
  return mcp_brief($p) + ['version' => $p['rev'], 'text' => $p['text']] + ($said ? ['feedback' => $said] : []) + $own('x') + $own('threads') + ['comment' => $p['comment']] + ($p['account'] === 'ms' ? ['keyword' => $p['keyword'], 'guide' => $p['guide']] : []) + ['media' => $p['media'], 'networks' => $p['networks'], 'notes' => $p['notes'], 'not_ready' => posts_problems($p)];
}
/** The post, unless it is no longer Claude's to change. */
function mcp_open(string $id): array {
  $p = posts_get($id);
  if ($p['trashed']) throw new McpRefusal('This post was deleted. Rihards can bring it back at https://rihardszeila.com/tools/posts first.');
  if ($p['sent']) throw new McpRefusal('This post is out already, so it cannot be changed here.');
  if ($p['approved']) throw new McpRefusal('This post is approved, so it cannot be changed here. Rihards can take the approval back at https://rihardszeila.com/tools/posts first.');
  return $p;
}

/** No day for a LinkedIn post of Rihards that nobody has read: on 2 January 2027 ten of them stood on the calendar. */
function mcp_read_first(array $p, mixed $day, bool $asked): void {
  if ($asked || !is_string($day) || $day === '' || ($p['account'] ?? 'me') !== 'me' || ($p['kind'] ?? 'post') !== 'post' || !in_array('linkedin', $p['networks'] ?? ['linkedin'], true)) return;
  if (!preg_match('/^REVIEWER \S+: PASS\b/', is_string($p['notes'] ?? null) ? $p['notes'] : '')) throw new McpRefusal('Nobody has read this post yet, so it gets no day. Put it through the post room first; its notes then say "REVIEWER <date>: PASS". Or send asked: true, if Rihards named this day for it themself.');
}

function mcp_call(string $name, array $in): array {
  $asked = ($in['asked'] ?? false) === true; unset($in['asked']);
  $id = preg_replace('/^.*#/', '', rz_str($in, 'post'));
  if ($name === 'list_posts') {
    foreach (['from', 'to'] as $k) if (isset($in[$k])) posts_fields(['date' => $in[$k]], 'me');
    $from = $in['from'] ?? ''; $to = $in['to'] ?? ''; $words = mb_strtolower(rz_str($in, 'search')); $show = $in['show'] ?? 'upcoming';
    $all = array_values(array_filter(posts_list(), fn($p) => mcp_shelf($p) === $show && $p['date'] >= $from && ($to === '' || $p['date'] !== '' && $p['date'] <= $to) && ($words === '' || str_contains(mb_strtolower("$p[title]\n$p[text]"), $words))));
    return ['posts' => array_map(mcp_brief(...), array_slice($all, 0, MCP_PAGE)), 'more' => max(0, count($all) - MCP_PAGE)];
  }
  if ($name === 'save_feedback') {
    if (rz_str($in, 'said') === '') throw new McpRefusal('Send what Rihards said, word for word.');
    $p = ($in['about'] ?? '') === 'note' ? posts_get($id) : mcp_open($id);
    return mcp_post(posts_say($id, $p['rev'], $in['about'] ?? null, $in['said']));
  }
  if ($name === 'list_feedback') {
    if (isset($in['since'])) posts_fields(['date' => $in['since']], 'me');
    [$said, $thrown] = posts_said($in['since'] ?? ''); $skip = is_int($in['skip'] ?? null) ? max(0, $in['skip']) : 0;
    return ['feedback' => array_slice($said, $skip, MCP_SAID), 'more' => max(0, count($said) - $skip - MCP_SAID), 'thrown_out' => $skip ? [] : $thrown];
  }
  if ($name === 'upload_link') {
    $key = bin2hex(random_bytes(32));
    rz_state('uploads.json', function (array &$s) use ($key) { $s = array_filter($s, fn($until) => $until > time()); $s[hash('sha256', $key)] = time() + 900; });
    return ['upload' => posts_site() . "/api/media.php/$key", 'works' => 'once, within 15 minutes'];
  }
  if ($name === 'read_post') return mcp_post(posts_get($id));
  if ($name === 'move_post') {
    $p = mcp_open($id); mcp_read_first($p, $in['date'] ?? null, $asked);
    return mcp_brief(posts_save($id, $p['rev'], ['date' => $in['date'] ?? null] + array_intersect_key($in, ['time' => 1]), false));
  }
  $set = array_diff_key($in, ['post' => 1, 'version' => 1]);
  if (!$set) throw new McpRefusal('There is nothing to change: send at least one part of the post.');
  if ($name === 'create_post') { mcp_read_first($set, $set['date'] ?? '', $asked); return mcp_post(posts_create($set)); }
  // edit_post
  if (isset($set['date']) || isset($set['time'])) throw new McpRefusal('Use move_post for the day and the time.');
  if (!is_int($in['version'] ?? null)) throw new McpRefusal('Use read_post first and send the version it gives.');
  mcp_open($id);
  // posts_save checks the version again as it writes. An approval does not change it, so that is looked at there too.
  return mcp_post(posts_save($id, $in['version'], $set, false));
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
  header("WWW-Authenticate: Bearer resource_metadata=\"$site/.well-known/oauth-protected-resource\"" . ($bearer === '' ? '' : ', error="invalid_token"'));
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
        'not_found' => 'There is no post with that id. Use one from list_posts.',
        'changed' => 'The post changed since it was read. Use read_post again, then make the edit on the new text.',
        'approved' => 'This post was approved just now, so it cannot be changed here.',
        'storage' => 'Post Desk could not keep that. Nothing was changed.',
        default => $e->getMessage() . '. Nothing was changed.', // "Invalid <part>"
      };
      $answer(['content' => [['type' => 'text', 'text' => $say]], 'isError' => true]);
    }
}
$fail(-32601, 'Method not found');
