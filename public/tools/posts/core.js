// Pure logic for Post Desk: reading a Notion calendar row and shaping it for the previews.
// No DOM here, so `node tests/post-desk.test.mjs` can check it.
(function (root) {
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Notion escapes Markdown characters (\$70, \|) and writes a line break inside a paragraph as <br /> (or a
  // trailing backslash); the post itself has none of that.
  const unescapeMd = (s) => s.replace(/(?<!\\)<br\s*\/?>|\\\n/g, "\n").replace(/^<p\s*\/>$/gm, "").replace(/\\([\\`*_{}\[\]()#+\-.!$|~<>])/g, "$1");
  // The way back, for text typed in the editor: escape what Notion would read as Markdown. A line that starts
  // "2026. gada" would become a numbered list, "# " a heading. "- Rihards" stays a list item, as the rows have it.
  // Lines of one paragraph are joined with <br />; a list keeps its lines and gets a blank line on either side.
  const isItem = (l) => /^\s*- /.test(l);
  const joinLines = (para) => para.split("\n").reduce((out, l, i, all) => {
    const items = isItem(l) + isItem(all[i - 1]);
    return out + (items === 2 ? "\n" : items ? "\n\n" : "<br />") + l;
  });
  const escapeMd = (s) => s
    .replace(/[\\$*_`~|<>\[\]]/g, (c) => "\\" + c)
    .replace(/^(\s*\d+)\.(?=\s)/gm, "$1\\.")
    .replace(/^(\s*)([#+])/gm, "$1\\$2")
    .split(/\n\s*\n/).map(joinLines).join("\n\n");

  // A row's page body holds the copy as "=== FINAL POST ===" style sections.
  function parsePage(text) {
    const m = /<content>([\s\S]*?)<\/content>/.exec(text || "");
    const body = m ? m[1] : text || "";
    const out = {};
    const re = /^=== (.+?) ===\s*$/gm;
    const heads = [];
    let h;
    while ((h = re.exec(body))) heads.push({ name: h[1].trim().toUpperCase(), start: h.index, end: re.lastIndex });
    heads.forEach((hd, i) => {
      const raw = body.slice(hd.end, i + 1 < heads.length ? heads[i + 1].start : body.length);
      out[hd.name] = raw;
    });
    const text_ = (k) => (out[k] == null ? "" : unescapeMd(out[k]).replace(/\n{3,}/g, "\n\n").trim());
    const urls = (k) => [...new Set((out[k] || "").match(/https?:\/\/[^\s)\]]+/g) || [])];
    const url = (k) => urls(k)[0] || "";
    // The section bodies exactly as Notion returned them: the editor saves by replacing one of these,
    // so a section someone changed in Notion meanwhile no longer matches and the save is refused.
    const raw = {};
    for (const k of EDITABLE) if (out[k] != null && out[k].trim()) raw[k] = out[k].trim();
    return {
      post: text_("FINAL POST"),
      comment: text_("FIRST COMMENT"),
      postLv: text_("FINAL POST LV"),
      commentLv: text_("FIRST COMMENT LV"),
      carousel: url("CAROUSEL URL"),
      video: url("VIDEO URL") || url("GIF URL"), // 9 Nov: a GIF rides in the video slot, as in the packager
      image: url("IMAGE URL"), // 24 Dec: a founder photo or one still graphic
      magnet: url("MAGNET URL"),
      // The Latvian creatives (2 Nov 2026). Their headings never contain "CAROUSEL URL" or "VIDEO URL",
      // so the English packager cannot mistake them for its own sections.
      carouselLv: url("LV CAROUSEL"),
      videoLv: url("LV VIDEO"),
      slidesLv: urls("LV SLIDES"),
      // 28 Nov (Founder OS, v21): the opening lines the Sunday batch kept, the chosen one first, and its outline.
      hooks: text_("HOOKS").split("\n").map((l) => l.trim()).filter(Boolean),
      outline: text_("OUTLINE"),
      raw,
    };
  }
  const EDITABLE = ["FINAL POST", "FIRST COMMENT", "FINAL POST LV", "FIRST COMMENT LV"];

  // The Notion edit for changed text: one search-and-replace per section that differs. [] when nothing changed.
  function textUpdates(page, edits) {
    return Object.entries(edits)
      .filter(([k, v]) => page.raw[k] != null && v.trim() !== unescapeMd(page.raw[k]).replace(/\n{3,}/g, "\n\n").trim())
      .map(([k, v]) => ({ old_str: page.raw[k], new_str: escapeMd(v.trim()) }));
  }

  // Where a feed cuts a post: after `chars` characters or `lines` lines, whichever comes first,
  // backed off to a word boundary. Blank lines count as lines, as they do on LinkedIn.
  function fold(text, chars, lines) {
    let cut = text.length;
    let seen = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === "\n" && ++seen === lines) { cut = i; break; }
    }
    if (cut > chars) {
      cut = chars;
      const sp = text.lastIndexOf(" ", cut);
      if (sp > chars * 0.6) cut = sp;
    }
    if (cut >= text.length) return { shown: text, cut: false };
    return { shown: text.slice(0, cut).replace(/[\s,.;:]+$/, ""), cut: true };
  }
  const linkedinFold = (t) => fold(t, 210, 3);
  const facebookFold = (t) => fold(t, 480, 5);

  // The X / Threads thread, exactly as the publisher's "Split into thread" node builds it (n8n mqawU1ptsxXLfVqx,
  // 4 Nov 2026): the post word for word, paragraphs packed under X's 280 weighted characters with a "1/ " prefix,
  // a long paragraph broken at sentences, then words, the "- Rihards" sign-off dropped. Keep the two in step.
  function thread(post) {
    const LIMIT = 280, PREFIX = 4;
    const w = (s) => [...s].reduce((n, ch) => { const c = ch.codePointAt(0);
      return n + (c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247) ? 1 : 2); }, 0);
    const max = LIMIT - PREFIX;
    const paras = String(post || "").replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.trim())
      .filter((p) => p && !/^[-–—]?\s*Rihards\.?$/.test(p));
    const pieces = [];
    for (const p of paras) {
      if (w(p) <= max) { pieces.push(p); continue; }
      let cur = "";
      for (const sent of p.match(/[^.!?\n]+[.!?]*\s*|\n/g) || [p]) {
        for (const bit of w(sent.trim()) <= max ? [sent] : sent.split(/(?<=\s)/)) {
          if (cur && w((cur + bit).trim()) > max) { pieces.push(cur.trim()); cur = ""; }
          cur += bit;
        }
      }
      if (cur.trim()) pieces.push(cur.trim());
    }
    const parts = [];
    for (const piece of pieces) {
      const last = parts.length - 1;
      if (last >= 0 && w(parts[last] + "\n\n" + piece) <= max) parts[last] += "\n\n" + piece;
      else parts.push(piece);
    }
    return parts.length > 1 ? parts.map((p, i) => `${i + 1}/ ${p}`) : parts;
  }

  const parseIso = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };
  const fmtDate = (iso) => {
    if (!iso) return "No date";
    const d = parseIso(iso);
    return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  };
  const weekday = (iso) => parseIso(iso).getUTCDay();

  // "B1 · Thu 29 Oct · Title (TEAM)": keep the name in step with the date when it carries one.
  function renameForDate(name, iso) {
    const re = /^(.*? · )(Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)( · )/;
    return re.test(name) ? name.replace(re, `$1${fmtDate(iso)}$4`) : name;
  }

  // A trailing "(TEAM)" or "(HOT TAKE)" is the post's tag; a lowercase aside like "(ROAS is mostly product)" is not.
  const TAG = /\s*\(([A-Z0-9][A-Z0-9 ]*)\)\s*$/;
  const PREFIX = /^.*? · (Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} \w{3} · /;
  const longName = (name) => name.replace(PREFIX, "").replace(TAG, "");
  // "TEAM" from "… (TEAM)", else the first three words of the name.
  function shortName(name) {
    const tag = TAG.exec(name);
    return tag ? tag[1] : longName(name).replace(/\s*\(.*$/, "").split(/\s+/).slice(0, 3).join(" ");
  }

  const slotFrom = (notes) => {
    const m = /schedules itself at (\d{1,2}:\d{2})/.exec(notes || "");
    return m ? m[1] : "";
  };
  // The guide's keyword. Since 7 Nov 2026 the text never asks for a comment (the ask is on the creative), so it is
  // read from the guide line ("The kit is called COLD:", "Materiālā E-PASTI"); the old "Comment X" form still reads.
  const KW = "[A-ZĀČĒĢĪĶĻŅŠŪŽ][A-ZĀČĒĢĪĶĻŅŠŪŽ0-9-]{1,15}(?![a-zāčēģīķļņšūž])";
  const keywordFrom = (post) => {
    const m = new RegExp(`(?:Comment (${KW}) and I will send it|Komentē (${KW}),|The (?:kit|pack|guide) is called (${KW})|[Mm]ateriālā (${KW}))`).exec(post || "");
    return m ? m[1] || m[2] || m[3] || m[4] : "";
  };
  // True when the post text asks for a comment with a keyword: never allowed since 7 Nov 2026 (it costs LinkedIn
  // reach). Matches only an uppercase keyword after Comment / Komentē, so "my comment was ignored" is fine.
  const asksForComment = (post) =>
    /\b[Cc]omment\s+["'“]?[A-Z][A-Z0-9-]{2,15}\b|\b[Kk]oment[eē]\s+["'„“]?[A-ZĀČĒĢĪĶĻŅŠŪŽ][A-ZĀČĒĢĪĶĻŅŠŪŽ0-9-]{1,15}(?![a-zāčēģīķļņšūž])/.test(post || "");
  // Every file loads from where it is hosted. A deck's cover sits beside its PDF.
  const coverUrl = (pdf) => (/\.pdf$/i.test(pdf || "") ? pdf.replace(/\.pdf$/i, "-cover.jpg") : "");
  const isGif = (url) => /\.gif$/i.test(url || "");
  const isImage = (url) => /\.(jpe?g|png)$/i.test(url || "");

  // "MS · Wed 11 Nov · …": a Mārketinga Skola post, Latvian only, for its Facebook page and Instagram (merged
  // into this calendar 3 Nov 2026). Its approval box is "Post Ready", never "Approved": the English 08:00
  // packager takes the oldest Approved row with no FINAL POST as a failure and would stall on it every day.
  const isMs = (name) => /^MS · /.test(name || "");
  const approvalProp = (row) => (row.ms ? "Post Ready" : "Approved");
  // Remove (25 Nov 2026): archive the row and untick its approval box. The 08:00 packager does not read Archived,
  // so an archived row that stayed approved would still go out. Notion's Archived view brings it back.
  const removeProps = (row) => ({ Archived: "__YES__", [approvalProp(row)]: "__NO__" });
  // 28 Nov: a newsletter issue draft (Format "Newsletter") lives in this calendar but is never a LinkedIn post.
  // The 08:00 packager reads Approved, not Format, so Approve is refused for it; the issue goes out from a live session.
  const canApprove = (row) => row.format !== "Newsletter";

  const yes = (v) => v === "__YES__" || v === true;
  // `row` is a queue item (see toQueue).
  function status(row, todayIso) {
    if (row.sent) return "sent";
    if (row.approved) return "approved";
    if (row.date && row.date < todayIso) return "missed";
    return "waiting";
  }

  // The packager runs at 08:00 Riga, Monday to Saturday. `now` is {iso, hour} in Riga.
  function nextRun(now) {
    let d = parseIso(now.iso);
    if (now.hour >= 8 || d.getUTCDay() === 0) d = new Date(d.getTime() + 864e5);
    if (d.getUTCDay() === 0) d = new Date(d.getTime() + 864e5);
    return d.toISOString().slice(0, 10);
  }

  // The Latvian publisher (n8n LUPj14M7Vs1zOEOr, 9:00 and 14:00 Riga) takes approved rows dated today or yesterday.
  const lvWillRun = (iso, todayIso) => !!iso && iso >= addDays(todayIso, -1);

  // Rows from the Content Calendar view -> the queue: not yet sent, by date, with clashes marked.
  function toQueue(rows, todayIso) {
    const q = rows
      .map((r) => ({
        url: r.url,
        name: r.Name || "Untitled",
        date: r["date:Date:start"] || "",
        ms: isMs(r.Name),
        approved: yes(isMs(r.Name) ? r["Post Ready"] : r.Approved),
        // The Latvian publisher ticks LV Posted and nothing else, so that is what "gone out" means on an MS row.
        sent: yes(r["Content Generated"]) || (isMs(r.Name) && yes(r["LV Posted"])),
        lvPosted: yes(r["LV Posted"]),
        enOnly: yes(r["EN only"]),
        archived: yes(r.Archived),
        jev: typeof r["Jev score"] === "number" ? r["Jev score"] : null,
        jevNotes: r["Jev notes"] || "",
        notes: r["Topic Angle"] || "",
        dayType: r["Day Type"] || "",
        goal: r.Goal || "",
        format: r.Format || "",
        hookType: r["Hook type"] || "",
        cta: r.CTA || "",
        raw: r,
      }))
      .filter((r) => !r.sent && !r.archived)
      .sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));
    q.forEach((r) => {
      r.status = status(r, todayIso);
      // Only posts for the same accounts clash: an English post and a Mārketinga Skola one share a day fine.
      r.clash = q.filter((o) => o !== r && o.date && o.date === r.date && o.ms === r.ms).map((o) => shortName(o.name));
    });
    return q;
  }

  // ---- rescheduling (7 Nov 2026) -------------------------------------------------
  // Posting days are Monday to Saturday: the 08:00 packager does not run on Sunday.
  const addDays = (iso, n) => new Date(parseIso(iso).getTime() + n * 864e5).toISOString().slice(0, 10);
  const nextPostingDay = (iso) => { let d = addDays(iso, 1); if (weekday(d) === 0) d = addDays(d, 1); return d; };

  // Drag `fromUrl` onto `toUrl`: the dates stay where they are and the posts take them in their new order, so a
  // reorder never adds or removes a posting day. Only upcoming posts for the same accounts (English rows, or
  // Mārketinga Skola rows) move among themselves. Returns [{url, date}] for the posts whose date changes.
  function reorder(queue, fromUrl, toUrl, todayIso) {
    const a = queue.find((r) => r.url === fromUrl), b = queue.find((r) => r.url === toUrl);
    if (!a || !b || a === b || a.ms !== b.ms) return [];
    const group = queue.filter((r) => r.ms === a.ms && r.date && r.date >= todayIso);
    if (!group.includes(a) || !group.includes(b)) return [];
    const dates = group.map((r) => r.date);
    const order = group.filter((r) => r !== a);
    order.splice(order.indexOf(b) + (group.indexOf(a) < group.indexOf(b) ? 1 : 0), 0, a);
    return order.map((r, i) => ({ url: r.url, date: dates[i] })).filter((c, i) => order[i].date !== c.date);
  }

  // "Push back from here": this post and every later post for the same accounts move to their next posting day.
  function pushBack(queue, fromUrl) {
    const i = queue.findIndex((r) => r.url === fromUrl);
    if (i < 0 || !queue[i].date) return [];
    const ms = queue[i].ms;
    return queue.slice(i).filter((r) => r.ms === ms && r.date).map((r) => ({ url: r.url, date: nextPostingDay(r.date) }));
  }

  // The first posting day from `fromIso` on with no other post for the same accounts: where a missed post goes.
  function nextFreeDay(queue, row, fromIso) {
    const taken = new Set(queue.filter((r) => r !== row && r.ms === row.ms && r.date).map((r) => r.date));
    let d = weekday(fromIso) === 0 ? addDays(fromIso, 1) : fromIso;
    while (taken.has(d)) d = nextPostingDay(d);
    return d;
  }

  const api = { unescapeMd, escapeMd, parsePage, textUpdates, fold, linkedinFold, facebookFold, thread, fmtDate, weekday, renameForDate,
    shortName, longName, slotFrom, keywordFrom, asksForComment, coverUrl, isGif, isImage, lvWillRun, isMs, approvalProp, removeProps, canApprove, status, nextRun, toQueue, addDays, nextPostingDay, reorder, pushBack, nextFreeDay };
  root.Desk = api;
})(window);
