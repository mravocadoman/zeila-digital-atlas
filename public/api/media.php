<?php
// The pictures, PDFs and videos uploaded in Post Desk (posts_upload in _posts.php), public so the networks can fetch them: /api/media.php/<name>.
// A POST to /api/media.php/<key> brings a new one from Claude. mcp.php gives the key out (upload_link); it works once, for a quarter of an hour.
declare(strict_types=1);
$name = ltrim((string) ($_SERVER['PATH_INFO'] ?? ''), '/');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  require __DIR__ . '/_posts.php';
  $key = hash('sha256', $name);
  $until = rz_state('uploads.json', function (array &$s) use ($key) { $until = $s[$key] ?? 0; unset($s[$key]); return $until; });
  if ($until <= time()) rz_reply(403, ['error' => 'This link was used already or is too old. Ask upload_link for another.']);
  try { rz_reply(200, ['url' => posts_upload($_FILES['file'] ?? [])]); }
  catch (PostsError $e) { rz_reply($e->status, ['error' => $e->getMessage() === 'Invalid file' ? 'Send one JPG, PNG, GIF, PDF or mp4 as "file".' : 'Post Desk could not keep the file.']); }
}
$file = (getenv('DESK_STORE') ?: dirname(__DIR__, 2) . '/rz-desk') . "/media/$name"; // the getenv() is for the tests only
if (!preg_match('/^[0-9a-f]{32}\.(jpg|png|gif|pdf|mp4)\z/', $name, $m) || !is_file($file)) { http_response_code(404); exit; }
header('Content-Type: ' . ['jpg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif', 'pdf' => 'application/pdf', 'mp4' => 'video/mp4'][$m[1]]);
header('Content-Length: ' . filesize($file));
header('Cache-Control: public, max-age=31536000, immutable');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
readfile($file);
