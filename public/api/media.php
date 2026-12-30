<?php
// The pictures, PDFs and videos uploaded in Post Desk (posts_upload in _posts.php), public so the networks can fetch them: /api/media.php/<name>.
declare(strict_types=1);
$name = ltrim((string) ($_SERVER['PATH_INFO'] ?? ''), '/');
$file = (getenv('DESK_STORE') ?: dirname(__DIR__, 2) . '/rz-desk') . "/media/$name"; // the getenv() is for the tests only
if (!preg_match('/^[0-9a-f]{32}\.(jpg|png|gif|pdf|mp4)\z/', $name, $m) || !is_file($file)) { http_response_code(404); exit; }
header('Content-Type: ' . ['jpg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif', 'pdf' => 'application/pdf', 'mp4' => 'video/mp4'][$m[1]]);
header('Content-Length: ' . filesize($file));
header('Cache-Control: public, max-age=31536000, immutable');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
readfile($file);
