<?php
// The posts of Post Desk: kept here, sent to the networks through Zernio (Rihards, 2026-12-24: "just build everything in the post desk").
// Used by posts.php (the page) and mcp.php (Claude). ZERNIO_API_KEY is a GitHub Actions secret that the deploy writes to rz-secrets.json.
// .htaccess refuses to serve anything under /api/_, so this file is never a page. Tested by tests/posts.test.mjs.
declare(strict_types=1);
require __DIR__ . '/_rz.php';

// Zernio's ids of the connected accounts. Rihards' own posts go to the first set, Mārketinga Skola's to the second.
const POSTS_ACCOUNTS = [
  'me' => ['linkedin' => '69b3aa4df7920cff86be895f', 'facebook' => '69f0b892985e734bf3cb6778', 'x' => '69f0b933985e734bf3cb6de9', 'threads' => '69f0bdcc985e734bf3cb993d'],
  'ms' => ['facebook' => '6aea59096a9b93d45b932f73', 'instagram' => '6aea5a7f4852e070c49e3d09', 'linkedin' => '6aea59d52f4c6a11c0bc9821'],
];
const POSTS_NAMES = ['linkedin' => 'LinkedIn', 'facebook' => 'Facebook', 'x' => 'X', 'threads' => 'Threads', 'instagram' => 'Instagram'];
const POSTS_PICTURES = ['linkedin' => 20, 'facebook' => 10, 'x' => 4, 'threads' => 20, 'instagram' => 10];
const POSTS_KEEP = 30; // days of copies
// What someone gets who comments a post's keyword (Mārketinga Skola only). LinkedIn has no private replies, so there the link is in the public one.
const POSTS_PROFILE = '69aabc3befd94db2d77049d8'; // Zernio's profile that holds the accounts
const POSTS_ANSWER = [
  'dm' => 'Paldies par komentāru! Te ir solītais materiāls. Ja saite neatveras, uzraksti mums šeit.',
  'button' => 'Atvērt materiālu',
  'replies' => ['Materiālu nosūtījām Tev privātā ziņā.', 'Saite jau ir Tavās privātajās ziņās.', 'Nosūtījām Tev materiālu, ieskaties privātajās ziņās.'],
  'linkedin' => 'Paldies! LinkedIn neļauj mums nosūtīt Tev privātu ziņu, tāpēc saite ir šeit:',
];

/** What went wrong, as a status and a short code: posts.php answers with both, mcp.php puts the code in words. */
class PostsError extends RuntimeException {
  public function __construct(public readonly int $status, string $code, public readonly array $more = []) { parent::__construct($code); }
}

function posts_dir(): string { return getenv('DESK_STORE') ?: dirname(__DIR__, 2) . '/rz-desk'; } // every getenv() here is for the tests only
function posts_site(): string { return getenv('RZ_SITE') ?: 'https://rihardszeila.com'; }
function posts_now(): int { return (int) (getenv('RZ_NOW') ?: time()); }

function posts_signed_in(): bool {
  $h = @fopen(posts_dir() . '/state.json', 'r');
  if (!$h) return false;
  flock($h, LOCK_SH);
  $s = json_decode((string) stream_get_contents($h), true);
  fclose($h);
  return ($s['in'][hash('sha256', (string) ($_COOKIE['__Host-desk'] ?? ''))] ?? 0) > time();
}

// --- keeping them ---

/** rz-desk/posts.json: read it, let $f change it, write it back whole. A copy from before the first change of a day is kept for a month. */
function posts_store(callable $f) {
  umask(0077);
  $dir = posts_dir();
  if (!is_dir($dir)) mkdir($dir);
  $lock = fopen("$dir/posts.lock", 'c');
  flock($lock, LOCK_EX);
  $file = "$dir/posts.json";
  $s = is_file($file) ? json_decode((string) file_get_contents($file), true) : ['posts' => []];
  if (!is_array($s['posts'] ?? null)) throw new PostsError(500, 'storage'); // damaged: never write over it
  foreach ($s['posts'] as $i => $p) $s['posts'][$i] += ['keyword' => '', 'guide' => '', 'said' => [], 'adapted' => posts_basis($s['posts'], $p)]; // older posts have none of these
  $was = $s;
  $out = $f($s);
  if ($s !== $was) {
    $copy = "$dir/posts-" . gmdate('Y-m-d') . '.json';
    if (is_file($file) && !is_file($copy)) {
      copy($file, $copy);
      $copies = array_filter(glob("$dir/posts-*.json"), fn($c) => preg_match('/posts-\d{4}-\d\d-\d\d\.json$/', $c));
      foreach (array_slice(array_reverse($copies), POSTS_KEEP) as $gone) unlink($gone);
    }
    $json = json_encode($s, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    if (file_put_contents("$file.new", $json) !== strlen($json) || !rename("$file.new", $file)) throw new PostsError(500, 'storage');
  }
  fclose($lock);
  return $out;
}
/** The post a short X post was made from: its notes start with "X OF <id>". Empty for any other post. */
function posts_source(array $p): string { return preg_match('/^X OF ([0-9a-f]+)/', $p['notes'], $m) ? $m[1] : ''; }
/** Which wording the X and Threads versions belong to, as a hash (`adapted`). The page compares it with the text as it stands now. */
function posts_basis(array $posts, array $p): string {
  $from = posts_source($p);
  if ($from === '') return $p['x'] || $p['threads'] ? md5($p['text']) : '';
  foreach ($posts as $q) if ($q['id'] === $from) return md5($q['text']);
  return '';
}
function posts_at(array $s, string $id): int {
  foreach ($s['posts'] as $i => $p) if ($p['id'] === $id) return $i;
  throw new PostsError(404, 'not_found');
}
function posts_get(string $id): array { return posts_store(fn(array &$s) => $s['posts'][posts_at($s, $id)]); }
/** Every post: by date, then the ones without a date in the order they were put. */
function posts_list(): array {
  $all = posts_store(fn(array &$s) => $s['posts']);
  usort($all, fn($a, $b) => [$a['date'] ?: '9', $a['time']] <=> [$b['date'] ?: '9', $b['time']]); // stable, so the order holds
  return $all;
}
/** Changes one post. $f gets the post (and all of them) and returns it; a real change counts one version up. */
function posts_change(string $id, callable $f): array {
  return posts_store(function (array &$s) use ($id, $f) {
    $i = posts_at($s, $id);
    $new = $f($s['posts'][$i], $s['posts']);
    if ($new !== $s['posts'][$i]) $s['posts'][$i] = array_replace($new, ['rev' => $new['rev'] + 1, 'updated' => posts_now()]);
    return $s['posts'][$i];
  });
}

/** The fields a page or Claude may set, checked one by one. */
function posts_fields($in, string $account): array {
  if (!is_array($in)) throw new PostsError(400, 'Invalid set');
  $text = fn($v, int $max) => is_string($v) && mb_strlen($v) <= $max;
  $all = fn($v, int $max, callable $ok) => is_array($v) && array_is_list($v) && count($v) <= $max && !array_filter($v, fn($x) => !$ok($x));
  $account = is_string($in['account'] ?? null) ? $in['account'] : $account;
  if (isset($in['account']) && isset(POSTS_ACCOUNTS[$account])) $in += ['networks' => array_keys(POSTS_ACCOUNTS[$account])];
  foreach ($in as $k => $v) {
    $ok = match ($k) {
      'title' => $text($v, 300),
      'text', 'notes' => $text($v, 20000),
      'comment' => $text($v, 3000),
      'keyword' => $v === '' || $account === 'ms' && is_string($v) && preg_match('/^[\p{L}\p{N}]{1,20}\z/u', $v),
      'guide' => $v === '' || $account === 'ms' && $text($v, 600), // whether it is an address yet is said by posts_ask, as it is typed bit by bit
      'kind' => in_array($v, ['post', 'idea'], true),
      'account' => is_string($v) && isset(POSTS_ACCOUNTS[$v]),
      'networks' => $all($v, 5, fn($n) => is_string($n) && isset(POSTS_ACCOUNTS[$account][$n])),
      'x', 'threads' => $all($v, 25, fn($t) => $text($t, 3000)),
      'media' => $all($v, 20, fn($u) => is_string($u) && strlen($u) <= 600 && preg_match('#^(https://|' . preg_quote(posts_site(), '#') . '/)[^\s"<>]+\z#', $u)),
      'date' => $v === '' || is_string($v) && preg_match('/^(\d{4})-(\d\d)-(\d\d)\z/', $v, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]),
      'time' => is_string($v) && preg_match('/^([01]\d|2[0-3]):[0-5]\d\z/', $v),
      default => false,
    };
    if (!$ok) throw new PostsError(400, "Invalid $k");
    if (is_string($v)) $in[$k] = str_replace(["\r\n", "\r", "\u{2028}", "\u{2029}"], "\n", $v);
  }
  if (isset($in['keyword'])) $in['keyword'] = mb_strtoupper($in['keyword']);
  // In one fixed order, so the same choice is never a change.
  if (isset($in['networks'])) $in['networks'] = array_values(array_intersect(array_keys(POSTS_ACCOUNTS[$account]), $in['networks']));
  return $in;
}
function posts_new(array $set): array {
  $new = posts_fields($set, 'me') + ['kind' => 'post', 'title' => '', 'date' => '', 'time' => '09:00', 'account' => 'me', 'networks' => array_keys(POSTS_ACCOUNTS['me']), 'text' => '', 'x' => [], 'threads' => [], 'comment' => '', 'keyword' => '', 'guide' => '', 'media' => [], 'notes' => '', 'said' => [], 'approved' => false, 'trashed' => 0, 'sent' => false, 'zernio' => []];
  return ['id' => bin2hex(random_bytes(5)), 'rev' => 1, 'updated' => posts_now()] + $new;
}
function posts_create(array $set): array {
  $new = posts_new($set);
  return posts_store(function (array &$s) use ($new) { return $s['posts'][] = $new + ['adapted' => posts_basis($s['posts'], $new)]; });
}
/** Whether every network it goes to has it. */
function posts_done(array $p): bool {
  return $p['sent'] && !array_filter($p['networks'], fn($n) => isset($p['zernio'][$n]) && $p['zernio'][$n]['status'] !== 'published');
}
function posts_may(array $p, array $new): void {
  if ($p['trashed']) throw new PostsError(409, 'trashed');
  if (posts_done($p) && array_replace($p, ['title' => $new['title'], 'notes' => $new['notes']]) !== $new) throw new PostsError(409, 'sent');
  if (!$p['approved']) return;
  if ($new['kind'] !== 'post' || $new['account'] !== $p['account']) throw new PostsError(409, 'approved');
  if ([$new['date'], $new['time']] !== [$p['date'], $p['time']] && posts_slot($new) <= posts_now()) throw new PostsError(409, 'past');
}
/** $approved false: only while it waits for a yes, which is all Claude may change. */
function posts_save(string $id, int $rev, $set, bool $approved = true): array {
  $p = posts_change($id, function (array $p, array $all) use ($rev, $set, $approved) {
    if ($p['approved'] && !$approved) throw new PostsError(409, 'approved');
    if ($p['rev'] !== $rev) throw new PostsError(409, 'changed', ['post' => posts_view($p)]);
    $new = array_replace($p, posts_fields($set, $p['account'])); // in place, so only a real change is one
    posts_may($p, $new);
    // Versions made by Claude, or started by hand, belong to the text of this moment. A word changed in them later does not make them newer.
    $short = posts_source($new) !== ''; $own = $new['x'] || $new['threads'];
    $made = $short ? !$approved && isset($set['text']) : !$own || !($p['x'] || $p['threads']) || !$approved && (isset($set['x']) || isset($set['threads']));
    if ($made) $new['adapted'] = posts_basis($all, $new);
    if (!$approved) $new['said'] = posts_answered($p, $new);
    return $new;
  });
  return $p['approved'] ? posts_sync($id) : $p;
}
/** Puts the posts named in $order in that order (it counts for those without a date) and gives the ones in $dates another day and time. */
function posts_order($order, $dates): array {
  if (!is_array($order) || !is_array($dates)) throw new PostsError(400, 'Invalid order');
  $moved = posts_store(function (array &$s) use ($order, $dates) {
    $places = array_map(fn($id) => posts_at($s, (string) $id), array_values($order));
    $line = array_map(fn($i) => $s['posts'][$i], $places);
    sort($places);
    foreach ($places as $n => $i) $s['posts'][$i] = $line[$n];
    $moved = [];
    foreach ($dates as $id => $d) {
      $i = posts_at($s, (string) $id); $p = $s['posts'][$i];
      $new = array_replace($p, posts_fields(array_intersect_key(is_array($d) ? $d : [], ['date' => 1, 'time' => 1]), $p['account']));
      posts_may($p, $new);
      if ($new !== $p) { $s['posts'][$i] = array_replace($new, ['rev' => $p['rev'] + 1, 'updated' => posts_now()]); $moved[] = $s['posts'][$i]; }
    }
    return $moved;
  });
  return array_map(fn($p) => $p['approved'] ? posts_sync($p['id']) : $p, $moved);
}

// --- what Rihards says about a post ---
// $p['said'], oldest first: { id, at, about, say, was, now }. about: "text" and "picture" ask Claude for another one, a "note" only says what they think.
// was: the text or the pictures it was said about. now: what Claude made of it, null until then. The next posts are written by it (list_feedback in mcp.php).

function posts_say(string $id, int $rev, $about, $say): array {
  $say = is_string($say) ? trim(str_replace(["\r\n", "\r"], "\n", $say)) : null;
  if (!in_array($about, ['text', 'picture', 'note'], true)) throw new PostsError(400, 'Invalid about');
  if ($say === null || mb_strlen($say) > 3000 || $about === 'note' && $say === '') throw new PostsError(400, 'Invalid say');
  return posts_change($id, function (array $p) use ($rev, $about, $say) {
    if ($p['rev'] !== $rev) throw new PostsError(409, 'changed', ['post' => posts_view($p)]); // said about words that are no longer there
    if ($about !== 'note') foreach (['trashed', 'sent', 'approved'] as $k) if ($p[$k]) throw new PostsError(409, $k);
    $p['said'][] = ['id' => bin2hex(random_bytes(4)), 'at' => posts_now(), 'about' => $about, 'say' => $say, 'was' => $about === 'picture' ? $p['media'] : $p['text'], 'now' => null];
    return $p;
  });
}
function posts_unsay(string $id, string $said): array {
  return posts_change($id, fn($p) => array_replace($p, ['said' => array_values(array_filter($p['said'], fn($s) => $s['id'] !== $said))]));
}
/** `said` after an edit by Claude: a new text answers what was asked about the text, new pictures what was asked about those. A second try counts instead of the first. */
function posts_answered(array $p, array $new): array {
  $said = $new['said'];
  foreach (['text' => 'text', 'picture' => 'media'] as $about => $k) {
    if ($new[$k] === $p[$k]) continue;
    $open = array_filter($said, fn($s) => $s['about'] === $about && $s['now'] === null);
    foreach ($said as $i => $s) if ($s['about'] === $about && $s['now'] === ($open ? null : $p[$k])) $said[$i]['now'] = $new[$k];
  }
  return $said;
}
/** Deletes for good what is already in the bin, with its uploaded pictures unless another post has them too. Gives the ids back.
 *  `thrown` keeps the name, the first words and what was said, so that nobody suggests it again. The daily copies hold the rest for a month. */
function posts_purge($ids): array {
  if (!is_array($ids) || !$ids || array_filter($ids, fn($id) => !is_string($id))) throw new PostsError(400, 'Invalid ids');
  // Its pictures now, and the ones from before Claude made others.
  $pictures = fn(array $p) => array_merge($p['media'], ...array_map(fn($s) => $s['about'] === 'picture' ? [...$s['was'], ...($s['now'] ?? [])] : [], $p['said']));
  $files = posts_store(function (array &$s) use ($ids, $pictures) {
    $out = array_map(fn($id) => $s['posts'][posts_at($s, $id)], array_values(array_unique($ids)));
    foreach ($out as $p) {
      if (!$p['trashed']) throw new PostsError(409, 'not_deleted');
      foreach ($p['zernio'] as $e) if (($e['status'] ?? '') !== 'published' && (isset($e['id']) || isset($e['unsure']))) throw new PostsError(409, 'still_scheduled');
      $s['thrown'][] = ['id' => $p['id'], 'at' => posts_now(), 'title' => $p['title'], 'account' => $p['account'], 'start' => mb_substr(trim($p['text']), 0, 200), 'said' => $p['said']];
    }
    $s['posts'] = array_values(array_filter($s['posts'], fn($p) => !in_array($p['id'], $ids, true)));
    return array_diff(array_merge(...array_map($pictures, $out)), ...array_map($pictures, $s['posts']));
  });
  foreach ($files as $url) if (preg_match('#/api/media\.php/([0-9a-f]{32}\.\w{3})\z#', $url, $m)) @unlink(posts_dir() . "/media/$m[1]");
  return array_values(array_unique($ids));
}
/** Everything said since a day, newest first, with what became of it, also about posts that are gone. */
function posts_said(string $since): array {
  $day = fn(int $at) => (new DateTimeImmutable("@$at"))->setTimezone(new DateTimeZone('Europe/Riga'))->format('Y-m-d');
  [$posts, $thrown] = posts_store(fn(array &$s) => [$s['posts'], $s['thrown'] ?? []]);
  $all = [];
  foreach ([...$posts, ...$thrown] as $p) foreach ($p['said'] as $s) {
    if ($s['say'] === '' || $day($s['at']) < $since) continue;
    $there = isset($p['text']); $k = $s['about'] === 'picture' ? 'media' : 'text';
    $all[] = ['at' => $s['at'], 'out' => ['id' => $s['id'], 'post' => $p['id'], 'title' => $p['title'], 'account' => $p['account'], 'day' => $day($s['at']), 'about' => $s['about'], 'said' => $s['say'], 'before' => $s['was']]
      + ($s['now'] === null ? [] : ['after' => $s['now']]) + ($there && $p[$k] !== ($s['now'] ?? $s['was']) ? ['today' => $p[$k]] : []) + ($there && !$p['trashed'] ? [] : ['thrown_out' => true])];
  }
  usort($all, fn($a, $b) => $b['at'] <=> $a['at']);
  $gone = array_filter($thrown, fn($p) => $day($p['at']) >= $since);
  return [array_column($all, 'out'), array_map(fn($p) => ['title' => $p['title'], 'start' => $p['start'], 'day' => $day($p['at'])], array_reverse(array_values($gone)))];
}

// --- what each network gets ---

/** Its day and time in Riga, as a moment. 0 without a day. */
function posts_slot(array $p): int { return $p['date'] === '' ? 0 : (new DateTimeImmutable("$p[date] $p[time]", new DateTimeZone('Europe/Riga')))->getTimestamp(); }

/** Length as X counts it: most letters 1, emoji and the like 2, a link 23. */
function posts_weight(string $s): int {
  $s = preg_replace('#https?://\S+#u', str_repeat('x', 23), $s);
  return mb_strlen($s) + (int) preg_match_all('/[^\x{0}-\x{10FF}\x{2000}-\x{200D}\x{2010}-\x{201F}\x{2032}-\x{2037}]/u', $s);
}
/** A text as a thread, word for word: paragraphs packed into parts, a long one broken at sentences, then words. A "- Rihards" at the end is dropped. */
function posts_split(string $text, int $limit): array {
  $max = $limit - 4; // "12/ "
  $pieces = [];
  foreach (preg_split('/\n\s*\n/u', trim($text)) as $para) {
    $para = trim($para);
    if ($para === '' || preg_match('/^[-–—]?\s*Rihards\.?\z/u', $para)) continue;
    if (posts_weight($para) <= $max) { $pieces[] = $para; continue; }
    $cur = '';
    foreach (preg_split('/(?<=[.!?]\s|\n)/u', $para) as $sentence) {
      foreach (posts_weight(trim($sentence)) <= $max ? [$sentence] : preg_split('/(?<=\s)/u', $sentence) as $bit) {
        if ($cur !== '' && posts_weight(trim($cur . $bit)) > $max) { $pieces[] = trim($cur); $cur = ''; }
        $cur .= $bit;
      }
    }
    if (trim($cur) !== '') $pieces[] = trim($cur);
  }
  $parts = [];
  foreach ($pieces as $piece) {
    $last = count($parts) - 1;
    if ($last >= 0 && posts_weight("$parts[$last]\n\n$piece") <= $max) $parts[$last] .= "\n\n$piece";
    else $parts[] = $piece;
  }
  return count($parts) > 1 ? array_map(fn($p, $i) => $i + 1 . "/ $p", $parts, array_keys($parts)) : $parts;
}
/** The parts of a thread: written on their own, or split from the text. */
function posts_parts(array $p, string $net): array {
  $own = array_values(array_filter(array_map(trim(...), $p[$net]), fn($t) => $t !== ''));
  return $own ?: posts_split($p['text'], $net === 'x' ? 280 : 500);
}
function posts_media(array $p, string $net): array {
  $type = fn(string $u): string => match (strtolower(pathinfo((string) parse_url($u, PHP_URL_PATH), PATHINFO_EXTENSION))) { 'gif' => 'gif', 'mp4', 'mov' => 'video', 'pdf' => 'document', default => 'image' };
  $all = array_map(fn($u) => ['type' => $type($u), 'url' => $u], $p['media']);
  $pdf = array_values(array_filter($all, fn($m) => $m['type'] === 'document'));
  if ($net === 'linkedin' && $pdf) return [$pdf[0]]; // LinkedIn takes a document alone
  $out = [];
  foreach ($all as $m) {
    if ($m['type'] !== 'document') $out[] = $m;
    elseif (!str_contains($m['url'], '/api/media.php/')) $out[] = ['type' => 'image', 'url' => preg_replace('/\.pdf\z/i', '-cover.jpg', $m['url'])]; // our decks have their cover beside them
  }
  return array_slice($out, 0, POSTS_PICTURES[$net]);
}
/** What is wrong with the keyword, in words. A text must never promise a guide that nothing sends. */
function posts_ask(array $p): string {
  if ($p['account'] !== 'ms') return '';
  $word = $p['keyword'];
  if ($word === '') {
    if (trim($p['guide']) !== '') return 'The guide has no keyword.';
    return preg_match('/(?i:komentē|raksti komentār\p{L}*)\s+[„“”"«]?(\p{Lu}[\p{Lu}\p{N}]{1,19})(?![\p{L}\p{N}])/u', $p['text'], $m) ? "The text asks for the comment $m[1], but nobody would get an answer. Add the keyword and its guide." : '';
  }
  if (trim($p['guide']) === '') return "$word has no guide to send yet.";
  if (!str_starts_with(trim($p['guide']), 'https://') || !filter_var(trim($p['guide']), FILTER_VALIDATE_URL)) return 'The link of the guide has to be a full https address.';
  return preg_match('/(?<![\p{L}\p{N}])' . preg_quote($word, '/') . '(?![\p{L}\p{N}])/iu', $p['text']) ? '' : "The text never asks for $word.";
}
/** Why it cannot go to this network yet, in words. '' when it can. */
function posts_problem(array $p, string $net): string {
  $name = POSTS_NAMES[$net];
  if (trim($p['text']) === '') return 'There is no text yet.';
  if ($ask = posts_ask($p)) return $ask;
  if ($net === 'x' || $net === 'threads') {
    $max = $net === 'x' ? 280 : 500;
    foreach (posts_parts($p, $net) as $i => $part) if (($w = posts_weight($part)) > $max) return 'Part ' . ($i + 1) . " is too long for $name ($w of $max characters).";
    return '';
  }
  $max = ['linkedin' => 3000, 'instagram' => 2200, 'facebook' => 60000][$net];
  if (($n = mb_strlen(trim($p['text']))) > $max) return "$name takes " . number_format($max) . ' characters, this has ' . number_format($n) . '.';
  return $net === 'instagram' && !posts_media($p, $net) ? 'Instagram needs a picture.' : '';
}
function posts_problems(array $p): array {
  return $p['networks'] ? array_values(array_unique(array_filter(array_map(fn($n) => posts_problem($p, $n), $p['networks'])))) : ['Choose at least one network.'];
}
/** The post as Zernio takes it, one per network. */
function posts_payload(array $p, string $net): array {
  $media = posts_media($p, $net); $extra = []; $text = trim($p['text']);
  if ($net === 'x' || $net === 'threads') {
    $parts = posts_parts($p, $net); $text = implode("\n\n", $parts);
    if (count($parts) > 1) $extra['threadItems'] = array_map(fn($t, $i) => ['content' => $t] + ($i === 0 && $media ? ['mediaItems' => $media] : []), $parts, array_keys($parts));
  } elseif ($net !== 'instagram' && trim($p['comment']) !== '') $extra['firstComment'] = trim($p['comment']);
  if ($net === 'linkedin' && ($media[0]['type'] ?? '') === 'document') $extra['documentTitle'] = mb_substr($p['title'] ?: 'Guide', 0, 100);
  return [
    'content' => $text, 'mediaItems' => $media,
    'platforms' => [['platform' => $net === 'x' ? 'twitter' : $net, 'accountId' => POSTS_ACCOUNTS[$p['account']][$net]] + ($extra ? ['platformSpecificData' => $extra] : [])],
    'isDraft' => false, 'scheduledFor' => gmdate('Y-m-d\TH:i:s\Z', posts_slot($p)), 'timezone' => 'Europe/Riga',
  ];
}

/** What was last sent is kept as this, so a change that did not arrive shows. */
function posts_hash(array $p, string $net): string { return hash('sha256', json_encode(posts_payload($p, $net))); }

/** The answer to the keyword as Zernio takes it. [] when the post has none. */
function posts_answer(array $p, string $net): array {
  if ($p['account'] !== 'ms' || $p['keyword'] === '') return [];
  $guide = trim($p['guide']); $say = POSTS_ANSWER;
  return ['name' => "MS $p[keyword] · $p[date]", 'keywords' => [$p['keyword']], 'matchMode' => 'word', 'typoTolerance' => true]
    + ($net === 'linkedin' ? ['commentReply' => "$say[linkedin] $guide"]
      : ['dmMessage' => $say['dm'], 'buttons' => [['type' => 'url', 'title' => $say['button'], 'url' => $guide]], 'commentReply' => $say['replies'][0], 'commentReplyVariations' => array_slice($say['replies'], 1), 'publicReplyPolicy' => 'after_dm']);
}
function posts_answer_hash(array $p, string $net, array $e): string { return hash('sha256', json_encode([posts_answer($p, $net), $e['id']])); }

// --- Zernio ---

function posts_key(): string { $k = getenv('RZ_ZERNIO_KEY'); return $k === false ? rz_secret('ZERNIO_API_KEY') : $k; }

/** One Zernio call, $path from /posts or /comment-automations on: [status, answer]. Status 0 when no answer came, so what happened is not known. */
function zernio(string $method, string $path, ?array $body = null, string $once = ''): array {
  $ch = curl_init((getenv('RZ_ZERNIO_URL') ?: 'https://zernio.com/api') . "/v1$path");
  curl_setopt_array($ch, [
    CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => isset($body['publishNow']) || str_ends_with($path, '/retry') ? 90 : 30, // sending it out now takes longer
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . posts_key(), 'Content-Type: application/json', ...($once ? ["Idempotency-Key: $once"] : [])],
  ]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  $raw = curl_exec($ch);
  $status = $raw === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  $j = is_string($raw) ? json_decode($raw, true) : null;
  if ($status < 200 || $status >= 300) error_log("post desk: zernio $method $path answered $status " . (is_string($j['error'] ?? null) ? $j['error'] : ''));
  return [$status, is_array($j) ? $j : []];
}
function posts_words(int $status, array $j): string {
  if (($j['code'] ?? '') === 'INBOX_REQUIRED') return "Zernio's plan does not include answering comments (its Inbox). Switch the plan at zernio.com/dashboard/billing, or take the keyword out.";
  if ($status === 401 || $status === 403) return 'Zernio did not accept the key.';
  if ($status === 0 || $status === 429 || $status >= 500 || ($j['code'] ?? '') === 'idempotency_conflict') return 'Zernio did not answer.';
  return 'Zernio said: ' . mb_substr(is_string($j['error'] ?? null) ? $j['error'] : "error $status", 0, 300);
}
/** Zernio no longer has the post. Its other 404s are about the account. */
function posts_gone(int $status, array $j): bool { return $status === 404 && !in_array($j['code'] ?? '', ['account_not_found', 'user_not_found'], true); }
/** Where a post stands on its network, from Zernio's answer. Anything but on its way or out is an error: Zernio stops a post when an account comes loose. */
function posts_stand(array $e, array $post): array {
  $on = $post['platforms'][0] ?? [];
  unset($e['error'], $e['url'], $e['unsure']);
  $e['id'] = $post['_id'] ?? $e['id'];
  $e['status'] = $post['status'] ?? $e['status'];
  $e['extra'] = array_values(array_intersect(['threadItems', 'firstComment', 'documentTitle'], array_keys(array_filter($on['platformSpecificData'] ?? []))));
  if ($e['status'] === 'published') $e = ['url' => (string) ($on['platformPostUrl'] ?? ''), 'post' => (string) ($on['platformPostId'] ?? '')] + $e;
  elseif ($e['status'] === 'failed') $e['error'] = mb_substr((string) ($on['errorMessage'] ?? 'The network refused it.'), 0, 300);
  elseif (!in_array($e['status'], ['scheduled', 'publishing'], true)) $e['error'] = "Zernio stopped it ($e[status]), so it will not go out. Check that the account is still connected there.";
  return $e;
}
function posts_look(array $e): array {
  [$st, $j] = zernio('GET', "/posts/$e[id]");
  if (posts_gone($st, $j)) return ['status' => '', 'try' => $e['try'] + 1, 'error' => 'It is no longer in Zernio.'] + array_intersect_key($e, ['hash' => 1]);
  return $st === 200 ? posts_stand($e, $j['post'] ?? []) : ['error' => posts_words($st, $j)] + $e;
}
/**
 * Makes one network's post in Zernio what it is here. $e is what is known of it there: id, status, hash of what was sent, error.
 * $again: "Try again" was pressed. Only then is one that failed or was stopped sent once more, as it may be out already.
 * $look: ask Zernio how it stands even when nothing changed.
 */
function posts_send(array $p, string $net, array $e, bool $again, bool $look): array {
  if ($problem = posts_problem($p, $net)) return ['error' => $problem] + $e;
  $body = posts_payload($p, $net); $hash = posts_hash($p, $net); $same = ($e['hash'] ?? '') === $hash;
  $went = fn(array $e): array => $e['status'] === 'published' && !$same ? ['old' => true] + $e : $e; // what went out is not what is written here
  if (posts_slot($p) <= posts_now()) {
    if (!isset($e['id'])) return ['error' => 'Its time passed and Zernio never confirmed it. Look at the network first, then take the approval back and pick a new day.'] + $e;
    if ($e['status'] !== 'failed') return $went(posts_look($e));
    if (!$again) return $e;
    if ($same) {
      [$st, $j] = zernio('POST', "/posts/$e[id]/retry");
      return $st >= 200 && $st < 300 && isset($j['post']) ? posts_stand($e, $j['post']) : ['error' => posts_words($st, $j)] + $e;
    }
    $e = posts_unsend($p, $net, $e);
    if (isset($e['id'])) return $went($e);
    $body = ['publishNow' => true] + array_diff_key($body, ['isDraft' => 1, 'scheduledFor' => 1]);
  } elseif ($same && (!$again || $e['status'] === 'scheduled')) return isset($e['id']) && ($look || isset($e['error'])) ? posts_look($e) : $e;
  $before = fn(array $e): array => isset($e['error']) ? ['error' => rtrim($e['error'], '.') . '. What Zernio has is from before this change.'] + $e : $e;
  $put = function (array $e) use ($body, $hash, $before): array {
    [$st, $j] = zernio('PUT', "/posts/$e[id]", $body);
    if (posts_gone($st, $j)) return ['status' => '', 'try' => $e['try'] + 1];
    if ($st === 0 || $st >= 500) unset($e['hash']); // it may have arrived: what is there is not known
    return $st === 200 ? ['hash' => $hash] + posts_stand($e, $j['post'] ?? []) : $before(['error' => posts_words($st, $j)] + $e);
  };
  if (isset($e['id'])) {
    // A thread or a first comment that is no longer there might survive an update, so then the old one goes and a new one is made.
    $e = array_diff($e['extra'] ?? [], array_keys($body['platforms'][0]['platformSpecificData'] ?? [])) ? $went($before(posts_unsend($p, $net, $e))) : $put($e);
    if (isset($e['id'])) return $e;
  }
  // Zernio answers the same key with the post it already made for a day, whatever the text, so a lost answer never makes two.
  if (($e['unsure'] ?? PHP_INT_MAX) < posts_now() - 82800) return ['error' => 'Zernio never confirmed it. Look there first, then take the approval back.'] + $e;
  unset($e['hash']);
  [$st, $j] = zernio('POST', '/posts', $body, "postdesk-$p[id]-$net-$e[try]");
  if ($st >= 200 && $st < 300 && isset($j['post']['_id'])) {
    $e = posts_stand($e, $j['post']);
    return $st === 200 ? $put($e) : ['hash' => $hash] + $e; // 200: the one from before, so bring it up to date
  }
  if ($there = $j['details']['existingPostId'] ?? $j['existingPostId'] ?? '') return ['error' => 'The same text is already going out on ' . POSTS_NAMES[$net] . ' within a day. Change the text or delete the other one.', 'try' => $e['try'] + 1] + $e;
  if ($st === 0 || $st === 409 || $st === 202 || $st >= 500) return ['error' => posts_words($st, $j), 'unsure' => $e['unsure'] ?? posts_now()] + $e;
  return ['error' => posts_words($st, $j), 'try' => $e['try'] + 1] + $e;
}
/** Takes one network's post out of Zernio. What comes back has an id only if it is still there, or went out. */
function posts_unsend(array $p, string $net, array $e): array {
  $none = ['status' => '', 'try' => $e['try'] + 1];
  if (!isset($e['id'])) {
    if (!isset($e['unsure']) || $e['unsure'] < posts_now() - 82800 || posts_slot($p) <= posts_now()) return $none;
    // It may be there: the same key brings back its id. If it never arrived this makes a draft, and that goes too.
    [$st, $j] = zernio('POST', '/posts', ['isDraft' => true] + posts_payload($p, $net), "postdesk-$p[id]-$net-$e[try]");
    if (!isset($j['post']['_id'])) return ['error' => posts_words($st, $j)] + $e;
    $e = ['id' => $j['post']['_id']] + $e;
  }
  // Zernio accepts a delete while it is already sending, and the post still goes out. So look first.
  [$st, $j] = zernio('GET', "/posts/$e[id]");
  if (posts_gone($st, $j)) return $none;
  if ($st !== 200) return ['error' => posts_words($st, $j)] + $e;
  $e = posts_stand($e, $j['post'] ?? []);
  if ($e['status'] === 'published') return $e;
  $left = (int) strtotime((string) ($j['post']['scheduledFor'] ?? '')) - posts_now();
  if ($e['status'] === 'publishing' || $e['status'] === 'scheduled' && $left <= 60 && $left > -3600) return ['error' => 'It is going out right now. Look again in a minute.'] + $e;
  [$st, $j] = zernio('DELETE', "/posts/$e[id]");
  if ($st >= 200 && $st < 300 || posts_gone($st, $j)) return $none;
  return $st === 400 ? posts_look($e) : ['error' => posts_words($st, $j)] + $e;
}
/**
 * Keeps the answer to the keyword in Zernio in line with a post: made once Zernio has the post, changed with it, gone with it. It waits for the post
 * and starts by itself when that goes out; for one that is out already it is made with the network's own id. $dm: its id, the hash of what was sent, error.
 */
function posts_dm(array $p, string $net, array $e, array $dm, bool $in, bool $again): array {
  $out = $e['status'] === 'published'; $body = posts_answer($p, $net); $path = '/comment-automations';
  if (!$out && (!$body || !isset($e['id']))) {
    if (!isset($dm['id'])) return [];
    [$st] = zernio('DELETE', "$path/$dm[id]");
    return $st >= 200 && $st < 300 || $st === 404 ? [] : ['id' => $dm['id']];
  }
  if (!$in || !$body || posts_problem($p, $net)) return $dm;
  $hash = posts_answer_hash($p, $net, $e);
  if (($dm['hash'] ?? '') === $hash && !($again && isset($dm['error']))) return $dm;
  $body += ['postTitle' => mb_substr(strtok(trim($p['text']), "\n"), 0, 120)] + ($out ? ['platformPostId' => $e['post'] ?? ''] : ['postId' => $e['id']]);
  if ($out && $body['platformPostId'] === '') return ['error' => 'It was out before the answer was ready. Set it up in Zernio.', 'hash' => $hash] + $dm;
  $new = ['profileId' => POSTS_PROFILE, 'accountId' => POSTS_ACCOUNTS[$p['account']][$net]];
  if (!isset($dm['id'])) { // look first: one whose answer got lost is there already
    [$st, $j] = zernio('GET', "$path?profileId=" . POSTS_PROFILE);
    if ($st !== 200) return ['error' => posts_words($st, $j)];
    foreach ($j['automations'] ?? [] as $a) if (($a['accountId'] ?? '') === $new['accountId'] && (($a['postId'] ?? '') === $e['id'] || $out && ($a['platformPostId'] ?? '') === $e['post'])) $dm['id'] = $a['id'];
  }
  if (isset($dm['id'])) {
    [$st, $j] = zernio('PATCH', "$path/$dm[id]", $body);
    if ($st === 404) unset($dm['id']);
  }
  if (!isset($dm['id'])) [$st, $j] = zernio('POST', $path, $new + $body);
  if ($st >= 200 && $st < 300) return ['id' => $dm['id'] ?? $j['automation']['id'] ?? '', 'hash' => $hash];
  // A refusal is not asked again by itself, only by "Try again" or a change. No answer is.
  return ['error' => posts_words($st, $j)] + ($st >= 400 && $st < 500 && !in_array($st, [401, 429], true) ? ['hash' => $hash] : []) + array_intersect_key($dm, ['id' => 1]);
}
/** Whether that answer still has to be made, changed or taken away. */
function posts_dm_due(array $p, string $net): bool {
  $e = $p['zernio'][$net] ?? []; $dm = $e['dm'] ?? [];
  if (!isset($e['id']) || !in_array($net, $p['networks'], true)) return false;
  return posts_answer($p, $net) ? ($dm['hash'] ?? '') !== posts_answer_hash($p, $net, $e) && !posts_problem($p, $net) : isset($dm['id']) && $e['status'] !== 'published';
}
/** Brings Zernio in line with a post: there while it is approved ($on), gone once it is not. One at a time; each answer is kept at once. */
function posts_sync(string $id, bool $on = true, bool $again = false, bool $look = false): array {
  ignore_user_abort(true); // a closed tab must not leave it half done
  set_time_limit(300);
  $lock = fopen(posts_dir() . '/zernio.lock', 'c');
  flock($lock, LOCK_EX);
  $p = posts_get($id); $why = '';
  $want = $on && $p['approved'] ? $p['networks'] : [];
  foreach (array_unique([...$want, ...array_keys($p['zernio'])]) as $net) {
    $e = ($p['zernio'][$net] ?? []) + ['status' => '', 'try' => 1]; $in = in_array($net, $want, true);
    $dm = $e['dm'] ?? []; unset($e['dm']);
    $keep = fn(array $e, array $dm) => posts_store(function (array &$s) use ($id, $net, $e, $dm) { $i = posts_at($s, $id); $s['posts'][$i]['zernio'][$net] = $e + ($dm ? ['dm' => $dm] : []); if ($e['status'] === 'published') $s['posts'][$i]['sent'] = true; });
    if ($e['status'] !== 'published') {
      $e = $in ? posts_send($p, $net, $e, $again, $look) : posts_unsend($p, $net, $e);
      if (!$in && $e['status'] !== 'published' && (isset($e['id']) || isset($e['unsure']))) $why = POSTS_NAMES[$net] . ': ' . ($e['error'] ?? 'it is still in Zernio.');
      $keep($e, $dm);
    }
    $now = posts_dm($p, $net, $e, $dm, $in, $again);
    if ($now !== $dm) $keep($e, $now);
  }
  if (!$on && $why === '') posts_store(function (array &$s) use ($id) { $s['posts'][posts_at($s, $id)]['approved'] = false; });
  fclose($lock);
  if (!$on && $why !== '') throw new PostsError(502, 'still_scheduled', ['post' => posts_view(posts_get($id)), 'why' => $why]);
  return posts_get($id);
}
function posts_approve(string $id, int $rev): array {
  if (posts_key() === '') throw new PostsError(503, 'no_zernio');
  // A text that promises a guide goes nowhere while Zernio refuses to send guides. No answer at all is no refusal: that is tried again later.
  $p = posts_get($id);
  if (posts_answer($p, 'facebook') && !posts_problems($p)) {
    [$st, $j] = zernio('GET', '/comment-automations?profileId=' . POSTS_PROFILE);
    if ($st >= 400 && $st < 500 && $st !== 429) throw new PostsError(409, 'not_ready', ['problems' => [posts_words($st, $j)]]);
  }
  posts_store(function (array &$s) use ($id, $rev) {
    $p = &$s['posts'][posts_at($s, $id)];
    if ($p['trashed']) throw new PostsError(409, 'trashed');
    if ($p['rev'] !== $rev) throw new PostsError(409, 'changed', ['post' => posts_view($p)]);
    if ($p['kind'] !== 'post') throw new PostsError(409, 'idea');
    if (posts_slot($p) <= posts_now()) throw new PostsError(409, 'past');
    if ($problems = posts_problems($p)) throw new PostsError(409, 'not_ready', ['problems' => $problems]);
    $p['approved'] = true;
  });
  return posts_sync($id);
}
/** Out of Zernio first; only then is it in the bin. */
function posts_trash(string $id): array {
  posts_sync($id, false);
  return posts_change($id, fn($p) => array_replace($p, ['trashed' => posts_now()]));
}
/** Whether one network of an approved post needs a look: it never got to Zernio, a change did not, it should be gone, or its time has come. */
function posts_due(array $p, string $net, bool $all): bool {
  $e = $p['zernio'][$net] ?? []; $status = $e['status'] ?? '';
  if (posts_dm_due($p, $net)) return true;
  if ($status === 'published') return false;
  if (!in_array($net, $p['networks'], true)) return isset($e['id']) || isset($e['unsure']);
  if (!isset($e['id'])) return isset($e['unsure']) || !isset($e['error']);
  return in_array($status, ['scheduled', 'publishing'], true) && ($all || isset($e['error']) || posts_slot($p) <= posts_now() || ($e['hash'] ?? '') !== posts_hash($p, $net));
}
/** Asks Zernio how the posts whose time has come went, and brings over what did not arrive there before. $all: the ones still waiting too. */
function posts_refresh(bool $all): array {
  $due = array_filter(posts_list(), fn($p) => $p['approved'] && !$p['trashed'] && array_filter([...$p['networks'], ...array_keys($p['zernio'])], fn($n) => posts_due($p, $n, $all)));
  return array_map(fn($p) => posts_sync($p['id'], look: $all), array_values(array_slice($due, 0, 20)));
}

/** A post as the page and Claude see it: with the threads it would become and what is missing. */
function posts_view(array $p): array {
  $p['zernio'] = (object) array_map(fn($e) => array_intersect_key($e, ['id' => 1, 'status' => 1, 'url' => 1, 'error' => 1, 'old' => 1, 'dm' => 1]), array_filter($p['zernio'], fn($e) => isset($e['id']) || isset($e['error'])));
  return $p + ['hash' => md5($p['text']), 'auto' => ['x' => posts_split($p['text'], 280), 'threads' => posts_split($p['text'], 500)], 'problems' => posts_problems($p)];
}

/** Keeps an uploaded picture, PDF or mp4 and gives its public address. A photo is saved anew, so where and when it was taken stays out; an mp4 is kept as it is. */
function posts_upload(array $file): string {
  $from = $file['tmp_name'] ?? '';
  if (!is_string($from) || ($file['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($from)) throw new PostsError(400, 'Invalid file');
  $type = @getimagesize($from)[2] ?? 0;
  $kind = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_GIF => 'gif'][$type] ?? (preg_match('/^(?:(%PDF-)|.{4}ftyp(?:iso|mp4|avc1|M4V ))/s', (string) file_get_contents($from, false, null, 0, 12), $m) ? (isset($m[1]) ? 'pdf' : 'mp4') : '');
  if ($kind === '') throw new PostsError(400, 'Invalid file');
  $dir = posts_dir() . '/media';
  umask(0077);
  if (!is_dir($dir)) mkdir($dir, 0700, true);
  $name = bin2hex(random_bytes(16)) . ".$kind";
  if ($kind === 'jpg') {
    $img = @imagecreatefromjpeg($from) ?: throw new PostsError(400, 'Invalid file');
    $turn = [3 => 180, 6 => -90, 8 => 90][@exif_read_data($from)['Orientation'] ?? 1] ?? 0;
    if ($turn) $img = imagerotate($img, $turn, 0);
    if (!imagejpeg($img, "$dir/$name", 92)) throw new PostsError(500, 'storage');
  } elseif (!move_uploaded_file($from, "$dir/$name")) throw new PostsError(500, 'storage');
  return posts_site() . "/api/media.php/$name";
}
