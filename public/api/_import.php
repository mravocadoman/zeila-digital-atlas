<?php
// The one move out of Notion (2026-12-24): the posting calendar and the open ideas come into Post Desk's own storage. Runs once, from the page's
// first visit, and only reads Notion. Delete this file, its lines in posts.php and index.html, the NOTION_TOKEN secret and tests/import.test.mjs afterwards.
declare(strict_types=1);

const IMPORT_POSTS = 'b14ecaef-046f-833f-b2b2-07c21be05c13'; // a view of all of Rihards' notes: only rows with a Day Type are posts
const IMPORT_IDEAS = 'e01840e2-c2b9-493c-956d-3196d635b7e6';
// The year post was put into Zernio as three drafts before this existed. They are taken over, so it cannot go out twice.
const IMPORT_DRAFTS = ['440ecaef046f815b8cd5f0a8775e3a71' => ['linkedin' => '6b2cfbdd88d28c72653fe0e3', 'x' => '6b2cfbdd890fa6998084efbf', 'threads' => '6b2cfbdd75f8d14ad6f7bdb7']];

function notion(string $method, string $path, ?array $body = null): array {
  $token = getenv('RZ_NOTION_TOKEN'); // the two getenv() are for the test only
  if ($token === false) $token = rz_secret('NOTION_TOKEN');
  $ch = curl_init((getenv('RZ_NOTION_URL') ?: 'https://api.notion.com') . $path);
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 25, CURLOPT_HTTPHEADER => ["Authorization: Bearer $token", 'Notion-Version: 2026-12-01', 'Content-Type: application/json']]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
  $raw = curl_exec($ch);
  $status = $raw === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  $j = is_string($raw) ? json_decode($raw, true) : null;
  if ($status === 200 && is_array($j)) return $j;
  error_log("post desk: notion $method $path answered $status " . ($j['code'] ?? ''));
  throw new PostsError(503, $status === 401 ? 'notion_key' : 'notion');
}
/** Every row of a database, as plain values. Notion sends only the title unless the other fields are asked for by name. */
function import_rows(string $source, array $fields, array $ask): array {
  $rows = []; $cursor = null; $only = implode('&', array_map(fn($f) => 'filter_properties=' . rawurlencode($f), $fields));
  do {
    $res = notion('POST', "/v1/data_sources/$source/query?$only", array_filter($ask + ['page_size' => 100, 'start_cursor' => $cursor]));
    foreach ($res['results'] ?? [] as $page) {
      $r = ['id' => str_replace('-', '', $page['id'])];
      foreach ($page['properties'] as $k => $p) {
        $v = $p[$p['type']] ?? null;
        $r[$k] = match ($p['type']) { 'title', 'rich_text' => implode('', array_column((array) $v, 'plain_text')), 'select', 'status' => $v['name'] ?? '', 'date' => substr($v['start'] ?? '', 0, 10), default => $v };
      }
      $rows[] = $r;
    }
    $cursor = $res['next_cursor'] ?? null;
  } while ($cursor);
  return $rows;
}
/** A page's "=== FINAL POST ===" sections. */
function import_sections(string $text): array {
  preg_match_all('/^=== (.+?) ===\s*$/mu', $text, $heads, PREG_OFFSET_CAPTURE);
  $out = [];
  foreach ($heads[0] as $i => [$line, $at]) {
    $from = $at + strlen($line);
    $out[strtoupper(trim($heads[1][$i][0]))] = trim(substr($text, $from, ($heads[0][$i + 1][1] ?? strlen($text)) - $from));
  }
  return $out;
}
/** Notion's Markdown as the post itself. */
function import_plain(string $s): string {
  $s = preg_replace(['/(?<!\\\\)<br\s*\/?>|\\\\\n/u', '/^<p\s*\/>$/mu', '/\\\\([\\\\`*_{}\[\]()#+\-.!$|~<>])/'], ["\n", '', '$1'], "$s\n");
  return trim(preg_replace('/\n{3,}/', "\n\n", $s));
}
function import_post(array $set, array $more = []): array { return array_replace(posts_new($set), $more); }

/** 2: the first live run (24 Dec 2026) brought the posts without their days, so it runs once more. */
function posts_moved(): bool { return posts_store(fn(array &$s) => ($s['moved'] ?? 0) === 2); }

function posts_import(): int {
  set_time_limit(280);
  if (posts_moved()) throw new PostsError(409, 'moved_already');
  if (posts_key() === '') throw new PostsError(503, 'no_zernio');
  $all = [];
  foreach (import_rows(IMPORT_POSTS, ['Name', 'Date', 'Topic Angle', 'Content Generated', 'LV Posted', 'EN only'], ['filter' => ['and' => [['property' => 'Day Type', 'select' => ['is_not_empty' => true]], ['property' => 'Archived', 'checkbox' => ['equals' => false]]]]]) as $r) {
    $s = import_sections(notion('GET', "/v1/pages/$r[id]/markdown?markdown_version=v2")['markdown'] ?? '');
    $links = fn(string $k): array => preg_match_all('/https:\/\/[^\s)\]]+/', $s[$k] ?? '', $m) ? array_values(array_unique($m[0])) : [];
    $ms = str_starts_with($r['Name'], 'MS · '); $sent = !empty($r['Content Generated']) || $ms && !empty($r['LV Posted']);
    $lead = preg_match('/^\S+ · ([^·]+) · /u', $r['Name'], $m) ? $m[1] : '';
    $set = [
      'title' => preg_replace('/^\S+ · [^·]+ · /u', '', $r['Name']), 'date' => $r['Date'] ?? '',
      'notes' => trim(($lead !== '' && !preg_match('/\d/', $lead) ? ucfirst($lead) . ".\n\n" : '') . ($r['Topic Angle'] ?? '')),
    ];
    $lv = ['account' => 'ms', 'text' => import_plain($s['FINAL POST LV'] ?? ''), 'comment' => import_plain($s['FIRST COMMENT LV'] ?? ''), 'media' => $links('LV SLIDES') ?: $links('LV CAROUSEL') ?: $links('LV VIDEO') ?: $links('IMAGE URL')] + $set;
    if ($ms) { $all[] = import_post($lv, ['sent' => $sent]); continue; }
    $p = import_post($set + ['text' => import_plain($s['FINAL POST'] ?? ''), 'comment' => import_plain($s['FIRST COMMENT'] ?? ''), 'media' => $links('CAROUSEL URL') ?: $links('GIF URL') ?: $links('VIDEO URL') ?: $links('IMAGE URL')], ['sent' => $sent]);
    foreach (IMPORT_DRAFTS[$r['id']] ?? [] as $net => $id) {
      [$st, $j] = zernio('GET', "/posts/$id");
      if ($st === 404) continue; // sent or deleted by hand meanwhile
      if ($st !== 200) throw new PostsError(503, 'zernio');
      $p['zernio'][$net] = $e = posts_stand(['id' => $id, 'status' => '', 'try' => 1], $j['post']);
      if ($e['status'] === 'scheduled') { // by hand, so that day counts
        $on = (new DateTimeImmutable($j['post']['scheduledFor']))->setTimezone(new DateTimeZone('Europe/Riga'));
        $p = array_replace($p, ['approved' => true, 'date' => $on->format('Y-m-d'), 'time' => $on->format('H:i')]);
      }
      $parts = array_column($j['post']['platforms'][0]['platformSpecificData']['threadItems'] ?? [], 'content');
      $p = array_replace($p, $net === 'linkedin' ? ['text' => $j['post']['content'], 'media' => array_column($j['post']['mediaItems'], 'url')] : [$net => $parts], $e['status'] === 'published' ? ['sent' => true, 'approved' => true] : []);
    }
    if ($p['zernio']) $p['networks'] = array_keys($p['zernio']);
    // Still only drafts there is as it should be. If some were scheduled, the others say they will not go out, and wait for "Try again".
    foreach ($p['zernio'] as $net => $e) if ($p['approved']) $p['zernio'][$net]['hash'] = posts_hash($p, $net); else unset($p['zernio'][$net]['error']);
    $all[] = $p;
    if (!$sent && empty($r['EN only']) && empty($r['LV Posted']) && $lv['text'] !== '') $all[] = import_post($lv); // its Latvian version is a post of its own now
  }
  foreach (import_rows(IMPORT_IDEAS, ['Idea', 'Status', 'Notes', 'Verdict', 'Your words'], []) as $r) {
    if (!in_array($r['Status'] ?? '', ['Idea', 'Needs you', 'Drafting'], true)) continue;
    $all[] = import_post(['kind' => 'idea', 'title' => mb_substr($r['Idea'], 0, 300), 'notes' => trim(implode("\n\n", array_filter([$r['Notes'] ?? '', $r['Verdict'] ?? '', $r['Your words'] ?? ''])))]);
  }
  posts_store(function (array &$s) use ($all) {
    if (($s['moved'] ?? 0) === 2) throw new PostsError(409, 'moved_already');
    $names = array_column($all, 'title'); // the first run's own, unless changed since
    $s = ['posts' => [...$all, ...array_filter($s['posts'], fn($p) => $p['rev'] > 1 || $p['approved'] || !in_array($p['title'], $names, true))], 'moved' => 2];
  });
  return count($all);
}
