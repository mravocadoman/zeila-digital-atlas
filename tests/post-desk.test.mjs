// node tests/post-desk.test.mjs: the parts of Post Desk (/tools/posts) that read Notion and write text back.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// core.js is a plain browser script that hangs its functions on window.Desk (the repo is "type": "module").
const window = {};
new Function("window", readFileSync(new URL("../public/tools/posts/core.js", import.meta.url), "utf8"))(window);
const D = window.Desk;

// A row as Notion returns it (ADS, 2 Nov 2026, shortened): escaped \$ and 2026\.
const page = `<page><content>
=== FINAL POST ===

\\$70 a day of real money.

→ An ad that spends \\$40 without a single sale gets switched off

Comment ADS and I will send it to you. Free, no email, no form.

- Rihards

=== FIRST COMMENT ===

Sent by hand, give me an hour.

=== CAROUSEL URL ===

[https://x.test/download/carousels/ads-seven-rules.pdf](https://x.test/download/carousels/ads-seven-rules.pdf)

=== VIDEO URL ===

[https://x.test/download/videos/ads-seven-rules.mp4](https://x.test/download/videos/ads-seven-rules.mp4)

=== FINAL POST LV ===

2026\\. gada 29. septembrī uzticēju Claude vadīt aktīvu Meta reklāmas kampaņu.

70 \\$ dienā, īsta nauda.

Komentē META, un saiti uz materiālu nosūtīsim privātā ziņā. Bez maksas.

=== FIRST COMMENT LV ===

Saiti nosūtīsim privātā ziņā.

=== LV VIDEO ===

[https://x.test/download/lv/ads-seven-rules-lv.mp4](https://x.test/download/lv/ads-seven-rules-lv.mp4)
</content></page>`;

const p = D.parsePage(page);
assert.equal(p.post.split("\n")[0], "$70 a day of real money.");
assert.equal(p.postLv.split("\n")[0], "2026. gada 29. septembrī uzticēju Claude vadīt aktīvu Meta reklāmas kampaņu.");
assert.equal(p.videoLv, "https://x.test/download/lv/ads-seven-rules-lv.mp4");
// 9 Nov: a GIF section fills the video slot.
const gp = D.parsePage("<page><content>=== FINAL POST ===\nx\n=== GIF URL ===\nhttps://x.test/download/gifs/black-friday-audit.gif\n</content></page>");
assert.equal(gp.video, "https://x.test/download/gifs/black-friday-audit.gif");
assert.equal(D.isGif(gp.video), true); assert.equal(D.isGif(p.videoLv), false); assert.equal(D.isGif(""), false);
// 24 Dec: a founder photo or one still graphic; its section sits before the post and never ends up in the text.
const ip = D.parsePage("<page><content>=== IMAGE URL ===\n[https://x.test/download/posts/six.jpg](https://x.test/download/posts/six.jpg)\n=== FINAL POST ===\nx\n</content></page>");
assert.equal(ip.image, "https://x.test/download/posts/six.jpg");
assert.equal(ip.post, "x");
// 28 Nov (Founder OS, v21): the Sunday batch writes the three opening lines it kept, the chosen one first.
const hp = D.parsePage("<page><content>=== HOOKS ===\nFirst line one\nSecond option\n\nThird option\n=== OUTLINE ===\nHook: x\n=== FINAL POST ===\nx\n</content></page>");
assert.deepEqual(hp.hooks, ["First line one", "Second option", "Third option"]);
assert.equal(hp.outline, "Hook: x");
assert.deepEqual(gp.hooks, []);
assert.equal(gp.outline, "");
assert.equal(p.carouselLv, "");
assert.equal(D.keywordFrom(p.post), "ADS");
assert.equal(D.keywordFrom(p.postLv), "META");

// Escaping is the exact inverse of what the connector does, so a saved section reads back the same.
for (const k of ["FINAL POST", "FINAL POST LV", "FIRST COMMENT"]) assert.equal(D.escapeMd(D.unescapeMd(p.raw[k])), p.raw[k], k);

// Nothing changed: no Notion call. One word changed: one replace, of exactly that section's stored text.
assert.deepEqual(D.textUpdates(p, { "FINAL POST": p.post, "FIRST COMMENT": p.comment }), []);
const ups = D.textUpdates(p, { "FINAL POST LV": p.postLv.replace("īsta nauda", "īsta, nevis testa nauda"), "FIRST COMMENT LV": p.commentLv });
assert.equal(ups.length, 1);
assert.equal(ups[0].old_str, p.raw["FINAL POST LV"]);
assert.ok(ups[0].new_str.startsWith("2026\\. gada") && ups[0].new_str.includes("70 \\$ dienā, īsta, nevis testa nauda."));

// A carousel row's Latvian slides: the PDF for the cover, every image for Instagram.
const car = D.parsePage(`=== LV CAROUSEL ===\n\n[https://x.test/lv/team-department-lv.pdf](https://x.test/lv/team-department-lv.pdf)\n\n=== LV SLIDES ===\n\n` +
  [1, 2].map((i) => `[https://x.test/lv/team-department-lv-0${i}.jpg](https://x.test/lv/team-department-lv-0${i}.jpg)`).join("\n\n"));
assert.equal(D.coverUrl(car.carouselLv), "https://x.test/lv/team-department-lv-cover.jpg");   // hosted beside its PDF
assert.equal(D.coverUrl(""), "");
assert.equal(car.slidesLv.length, 2);

// A Mārketinga Skola row: Latvian only, approved through Post Ready.
const q = D.toQueue([
  { url: "a", Name: "MS · Fri 6 Nov · Rezultāts: ROAS 36,34 (STORY)", "date:Date:start": "2026-11-06", Approved: "__YES__", "Post Ready": "__NO__" },
  { url: "b", Name: "B1 · Fri 6 Nov · Every carousel on my profile is drawn by code (CAROUSEL)", "date:Date:start": "2026-11-06", Approved: "__YES__" },
], "2026-11-03");
assert.equal(q[0].ms, true); assert.equal(q[0].approved, false);       // Approved means nothing on an MS row
assert.equal(D.approvalProp(q[0]), "Post Ready"); assert.equal(D.approvalProp(q[1]), "Approved");
// Remove archives the row and unticks the box the packager reads; an archived row leaves the queue.
assert.deepEqual(D.removeProps(q[1]), { Archived: "__YES__", Approved: "__NO__" });
assert.deepEqual(D.removeProps(q[0]), { Archived: "__YES__", "Post Ready": "__NO__" });
assert.equal(D.toQueue([{ url: "c", Name: "B1 · Mon 9 Nov · Gone (AUDIT)", "date:Date:start": "2026-11-09", Archived: "__YES__" }], "2026-11-03").length, 0);
// The Founder OS properties ride along for the card's chips; old rows without them give empty strings.
const fq = D.toQueue([{ url: "f", Name: "X", "date:Date:start": "2026-12-04", Goal: "Connection", Format: "Guide", "Hook type": "Number", CTA: "Featured guide" }, { url: "g", Name: "Y", "date:Date:start": "2026-12-07" }], "2026-11-28");
assert.deepEqual([fq[0].goal, fq[0].format, fq[0].hookType, fq[0].cta], ["Connection", "Guide", "Number", "Featured guide"]);
assert.deepEqual([fq[1].goal, fq[1].format, fq[1].hookType, fq[1].cta], ["", "", "", ""]);
// A newsletter issue draft sits in the same calendar but is never a LinkedIn post: Approve is refused for it,
// or the 08:00 packager could take it (it reads Approved, not Format).
assert.equal(D.canApprove({ ...fq[0], format: "Newsletter" }), false);
assert.equal(D.canApprove(fq[0]), true);
assert.equal(D.shortName(q[0].name), "STORY");
assert.deepEqual(q[0].clash, []); assert.deepEqual(q[1].clash, []);   // different accounts, same day: fine
assert.equal(D.renameForDate(q[0].name, "2026-11-11"), "MS · Wed 11 Nov · Rezultāts: ROAS 36,34 (STORY)");
assert.equal(D.isImage("https://x.test/lv/ms-2026-11-06-result-story-01.jpg"), true);
assert.equal(D.isImage("https://x.test/lv/ms-2026-11-05-ai-latvian-01.mp4"), false);

// The Latvian publisher ticks LV Posted, never Content Generated: an MS row it took has gone out, an English one has not.
const lvq = D.toQueue([
  { url: "m", Name: "MS · Fri 6 Nov · X (Y)", "date:Date:start": "2026-11-06", "Post Ready": true, "LV Posted": true },
  { url: "e", Name: "B1 · Fri 6 Nov · X (Y)", "date:Date:start": "2026-11-06", Approved: true, "LV Posted": true, "EN only": false },
  { url: "o", Name: "B1 · Sat 7 Nov · X (Z)", "date:Date:start": "2026-11-07", "EN only": true },
], "2026-11-03");
assert.deepEqual(lvq.map((r) => [r.url, r.lvPosted, r.enOnly]), [["e", true, false], ["o", false, true]]);
// It takes rows dated today or yesterday, Riga time. An older MS post stays put until it gets a new date.
assert.deepEqual(["2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11"].map((d) => D.lvWillRun(d, "2026-11-10")), [false, true, true, true]);

// 23 Dec 2026: Notion now writes a line break inside a paragraph as <br />. It reads as a line break and is saved
// back as the same thing; before, the preview showed the tag and a save would have broken it.
const br = D.parsePage("=== FINAL POST ===\n\nHello \\$5\n\n- one\n- two\n\nCheers,<br />Rihards\n\n=== FIRST COMMENT ===\n\na\\\nb\n<p />\nc");
assert.equal(br.post, "Hello $5\n\n- one\n- two\n\nCheers,\nRihards");
assert.equal(br.comment, "a\nb\n\nc");
assert.equal(D.escapeMd(D.unescapeMd(br.raw["FINAL POST"])), br.raw["FINAL POST"]);
assert.deepEqual(D.textUpdates(br, { "FINAL POST": br.post, "FIRST COMMENT": br.comment }), []);
// Typed lines: a list next to a line of text needs a blank line between them, or Notion folds them into one block.
assert.equal(D.escapeMd("Two things:\n- a\n- b\nThat is all\nreally"), "Two things:\n\n- a\n- b\n\nThat is all<br />really");
assert.equal(D.escapeMd("one\n\n\n\ntwo"), "one\n\ntwo");

console.log("core.test: ok");

// ---- 7 Nov 2026: no comment ask in the text, and rescheduling ----
assert.equal(D.keywordFrom("The kit is called COLD: the whole setup."), "COLD");
assert.equal(D.keywordFrom("The pack is called AUDIT: all seven prompts."), "AUDIT");
assert.equal(D.keywordFrom("Visi septiņi prompti ir materiālā AUDITS."), "AUDITS");
assert.equal(D.keywordFrom("Materiālā E-PASTI ir viss."), "E-PASTI");
assert.equal(D.keywordFrom("A post with no guide line."), "");
assert.equal(D.asksForComment("Comment AUDIT and I will send it to you."), true);
assert.equal(D.asksForComment("Komentē E-PASTI, un saiti nosūtīsim."), true);
assert.equal(D.asksForComment("my comment was ignored. Comment tension. Komentāros AI."), false);
assert.equal(D.asksForComment("The kit is called COLD: the whole setup."), false);

assert.equal(D.nextPostingDay("2026-11-07"), "2026-11-09");   // Sat -> Mon, Sunday skipped
assert.equal(D.nextPostingDay("2026-11-09"), "2026-11-10");
const row = (url, date, ms = false) => ({ url, date, ms, name: url });
const Q = [row("a", "2026-11-09"), row("ms", "2026-11-10", true), row("b", "2026-11-10"), row("c", "2026-11-12"), row("d", "2026-11-13")];
// Drag d onto b: d takes b's day and b, c move down one slot; the MS row is untouched.
assert.deepEqual(D.reorder(Q, "d", "b", "2026-11-08"), [{ url: "d", date: "2026-11-10" }, { url: "b", date: "2026-11-12" }, { url: "c", date: "2026-11-13" }]);
// Drag a onto c: a moves after c.
assert.deepEqual(D.reorder(Q, "a", "c", "2026-11-08"), [{ url: "b", date: "2026-11-09" }, { url: "c", date: "2026-11-10" }, { url: "a", date: "2026-11-12" }]);
assert.deepEqual(D.reorder(Q, "a", "ms", "2026-11-08"), []);            // never across accounts
assert.deepEqual(D.reorder(Q, "a", "b", "2026-11-11"), []);             // a is in the past: not reordered
// Push back from c: c and d each move one posting day; a, b and the MS row stay.
assert.deepEqual(D.pushBack(Q, "c"), [{ url: "c", date: "2026-11-13" }, { url: "d", date: "2026-11-14" }]);
// A missed post goes to the first open posting day for its accounts.
const missed = row("m", "2026-11-06");
assert.equal(D.nextFreeDay([missed, ...Q], missed, "2026-11-09"), "2026-11-11");
assert.equal(D.nextFreeDay([missed, ...Q], missed, "2026-11-08"), "2026-11-11");  // a Sunday start moves to Monday, then past the taken days
console.log("reschedule: ok");

// The preview thread is the publisher's thread (n8n "Split into thread"): every word kept, in order, under 280.
{
  const team = "My marketing department has nine workers.\n\n" + "word ".repeat(120).trim() + ". Second sentence → here.\n\nThe kit is called TEAM.\n\n- Rihards";
  const t = D.thread(team);
  const body = t.map((p) => p.replace(/^\d+\/ /, "")).join(" ").replace(/\s+/g, " ").trim();
  assert.strictEqual(body, team.replace(/\n\n- Rihards$/, "").replace(/\s+/g, " ").trim());
  assert(t.length >= 2 && t.every((p) => p.length <= 280) && t[0].startsWith("1/ "));
  assert.deepStrictEqual(D.thread("Short post.\n\n- Rihards"), ["Short post."]);
  console.log("thread: ok");
}
