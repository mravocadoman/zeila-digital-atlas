<?php
// Post Desk (/tools/posts): reads and edits the posting calendar in Notion. POST only, signed in only.
// The sign-in is Claude OS's (desk.php). The Notion calls are in _posts.php. Tested by tests/posts.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_posts.php';

set_exception_handler(fn(Throwable $e) => $e instanceof PostsError ? rz_reply($e->status, ['error' => $e->getMessage()]) : throw $e);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rz_reply(405, ['error' => 'POST only']);
$from = parse_url((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
if (($from['host'] ?? '') . (isset($from['port']) ? ':' . $from['port'] : '') !== ($_SERVER['HTTP_HOST'] ?? '-')) rz_reply(403, ['error' => 'wrong site']);
if (!posts_signed_in()) rz_reply(401, ['error' => 'signed_out']);
$d = json_decode((string) file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($d)) rz_reply(400, ['error' => 'Invalid JSON']);

switch ($d['do'] ?? '') {
  case 'list':
    rz_reply(200, ['rows' => posts_list()]);

  case 'page':
    $id = posts_id(posts_page_or_404(rz_str($d, 'url')));
    rz_reply(200, ['text' => notion('GET', "/v1/pages/$id/markdown?markdown_version=v2")['markdown'] ?? '']);

  case 'props':
    $props = posts_props($d['props'] ?? null) ?? rz_reply(400, ['error' => 'Invalid props']);
    $id = posts_id(posts_page_or_404(rz_str($d, 'url')));
    rz_reply(200, ['row' => posts_row(notion('PATCH', "/v1/pages/$id", ['properties' => $props]))]);

  case 'text':
    $updates = posts_updates($d['updates'] ?? null) ?? rz_reply(400, ['error' => 'Invalid updates']);
    $id = posts_id(posts_page_or_404(rz_str($d, 'url')));
    $res = notion('PATCH', "/v1/pages/$id/markdown", ['markdown_version' => 'v2', 'type' => 'update_content', 'update_content' => ['content_updates' => $updates]]);
    rz_reply(200, ['text' => $res['markdown'] ?? '', 'partial' => !empty($res['warnings'])]);
}
rz_reply(400, ['error' => 'Invalid action']);
