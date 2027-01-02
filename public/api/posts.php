<?php
// Post Desk (/tools/posts): the posts, and sending them to Zernio. POST only, signed in only.
// The sign-in is Claude OS's (desk.php). Everything it does is in _posts.php. Tested by tests/posts.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_posts.php';
require __DIR__ . '/_import.php';

set_exception_handler(fn(Throwable $e) => $e instanceof PostsError ? rz_reply($e->status, ['error' => $e->getMessage()] + $e->more) : throw $e);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rz_reply(405, ['error' => 'POST only']);
$from = parse_url((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
if (($from['host'] ?? '') . (isset($from['port']) ? ':' . $from['port'] : '') !== ($_SERVER['HTTP_HOST'] ?? '-')) rz_reply(403, ['error' => 'wrong site']);
if (!posts_signed_in()) rz_reply(401, ['error' => 'signed_out']);
if (($_POST['do'] ?? '') === 'upload') rz_reply(200, ['url' => posts_upload($_FILES['file'] ?? [])]);

$d = json_decode((string) file_get_contents('php://input', false, null, 0, 400000), true);
if (!is_array($d)) rz_reply(400, ['error' => 'Invalid JSON']);
$id = rz_str($d, 'id'); $rev = is_int($d['rev'] ?? null) ? $d['rev'] : 0;
$one = fn(array $p) => rz_reply(200, ['post' => posts_view($p)]);
$many = fn(array $all, array $more = []) => rz_reply(200, ['posts' => array_map(posts_view(...), $all)] + $more);

switch ($d['do'] ?? '') {
  case 'list': $many(posts_list(), ['ready' => posts_key() !== '', 'fresh' => !posts_moved(), 'answer' => POSTS_ANSWER]);
  case 'import': rz_reply(200, ['moved' => posts_import()]);
  case 'refresh': $many(posts_refresh(!empty($d['all'])));
  case 'create': $one(posts_create(is_array($d['set'] ?? null) ? $d['set'] : []));
  case 'save': $one(posts_save($id, $rev, $d['set'] ?? null));
  case 'order': $many(posts_order($d['order'] ?? null, $d['dates'] ?? null));
  case 'approve': $one(posts_approve($id, $rev));
  case 'takeback': $one(posts_sync($id, false));
  case 'sync': $one(posts_sync($id, again: true));
  case 'trash': $one(posts_trash($id));
  case 'purge': rz_reply(200, ['gone' => posts_purge($d['ids'] ?? null)]);
  case 'say': $one(posts_say($id, $rev, $d['about'] ?? null, $d['say'] ?? null));
  case 'unsay': $one(posts_unsay($id, rz_str($d, 'said')));
  case 'restore': $one(posts_change($id, fn($p) => array_replace($p, ['trashed' => 0])));
}
rz_reply(400, ['error' => 'Invalid action']);
