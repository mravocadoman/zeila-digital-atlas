// Pure logic for Post Desk: dates, order, status, and where a feed cuts a post. No DOM here, so tests/post-desk.test.mjs can check it.
(function (root) {
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = (iso) => new Date(iso + "T00:00:00Z");
  const fmtDate = (iso) => (iso ? `${DAYS[day(iso).getUTCDay()]} ${day(iso).getUTCDate()} ${MONTHS[day(iso).getUTCMonth()]}` : "No day yet");
  // The posts go out on Tuesdays and Fridays, so that is where a new day comes from. Any other day can be picked by hand.
  function nextDay(iso) {
    const d = day(iso);
    do d.setUTCDate(d.getUTCDate() + 1); while (![2, 5].includes(d.getUTCDay()));
    return d.toISOString().slice(0, 10);
  }

  // `now` is { iso, time } in Riga.
  const past = (p, now) => p.date && `${p.date} ${p.time}` <= `${now.iso} ${now.time}`;
  // The networks that count: the chosen ones, and any switched off that Zernio still has.
  const nets = (p) => [...p.networks, ...Object.keys(p.zernio).filter((n) => !p.networks.includes(n) && p.zernio[n].id && p.zernio[n].error)];
  function status(p, now) {
    if (p.trashed) return "trash";
    if (p.kind === "idea") return "idea";
    const on = nets(p).map((n) => p.zernio[n] || {});
    if (p.approved && on.some((z) => z.error || !z.status || z.dm?.error)) return "problem";
    if (p.sent) return "published";
    return p.approved ? "approved" : past(p, now) ? "missed" : "draft";
  }

  // The posts one can be moved among: the same account's, not out yet. Those with a day to come, then those without one.
  function lines(all, account, now) {
    const own = all.filter((p) => p.account === account && p.kind === "post" && !p.trashed && !p.sent);
    return { dated: own.filter((p) => p.date && !past(p, now)), loose: own.filter((p) => !p.date) };
  }
  // Puts post `id` in front of post `before`, at the "end" of the dated ones, or after all those with "none" for a day.
  // The days stay where they are and the posts take them. A post that had no day yet pushes the rest on, and the last one gets a new day.
  // Returns what the server's `order` wants: { order: [ids without a day, in order], dates: { id: { date, time } } }.
  function move(all, id, before, now) {
    const p = all.find((x) => x.id === id), { dated, loose } = lines(all, p.account, now), dates = {};
    // In front of a post of the other account: the next one of its own is what counts.
    let to = before;
    if (!["end", "none"].includes(to) && all.find((x) => x.id === to)?.account !== p.account) {
      const next = all.slice(all.findIndex((x) => x.id === to)).find((x) => dated.includes(x) || loose.includes(x));
      to = next ? next.id : "end";
      if (next && !next.date) to = "end";
    }
    if (to === id) return { order: [], dates };
    const put = (line) => { const rest = line.filter((x) => x !== p), i = rest.findIndex((x) => x.id === to); rest.splice(i < 0 ? rest.length : i, 0, p); return rest; };
    if (to === "none" || loose.some((x) => x.id === to)) {
      if (p.date) dates[id] = { date: "", time: p.time };
      return { order: put(loose).map((x) => x.id), dates };
    }
    const slots = dated.map((x) => ({ date: x.date, time: x.time }));
    if (!dated.includes(p)) slots.push({ date: nextDay(slots.length ? slots.at(-1).date : now.iso), time: p.time });
    put(dated).forEach((x, i) => { if (x.date !== slots[i].date || x.time !== slots[i].time) dates[x.id] = slots[i]; });
    return { order: [], dates };
  }
  // Where one step up (-1) or down (1) leads, as `move` takes it. null when there is nowhere to go.
  function step(all, id, by, now) {
    const p = all.find((x) => x.id === id), { dated, loose } = lines(all, p.account, now);
    const line = dated.includes(p) ? dated : loose.includes(p) ? loose : null;
    if (!line) return by > 0 && dated.length ? dated[0].id : by > 0 ? "end" : null; // a missed one goes to the front of what is to come
    const i = line.indexOf(p);
    if (by < 0) return i > 0 ? line[i - 1].id : line === loose ? "end" : null;
    return i === line.length - 1 ? null : line[i + 2]?.id ?? (line === loose ? "none" : "end");
  }

  // Where a feed cuts a post: after `chars` characters or `rows` lines, whichever comes first, back to a word.
  function fold(text, chars, rows) {
    let cut = text.length, seen = 0;
    for (let i = 0; i < text.length; i++) if (text[i] === "\n" && ++seen === rows) { cut = i; break; }
    if (cut > chars) { const sp = text.lastIndexOf(" ", chars); cut = sp > chars * 0.6 ? sp : chars; }
    return cut >= text.length ? { shown: text, cut: false } : { shown: text.slice(0, cut).replace(/[\s,.;:]+$/, ""), cut: true };
  }
  // Length as X counts it. The server's posts_weight() decides; this is for the counter while typing.
  const weight = (s) => [...s.replace(/https?:\/\/\S+/g, "x".repeat(23))].reduce((n, ch) => { const c = ch.codePointAt(0);
    return n + (c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247) ? 1 : 2); }, 0);
  const kind = (url) => { const x = /\.(\w+)(?:[?#]|$)/.exec(url)?.[1].toLowerCase(); return x === "pdf" ? "pdf" : ["mp4", "mov"].includes(x) ? "video" : "image"; };

  root.Desk = { fmtDate, nextDay, past, nets, status, lines, move, step, fold, weight, kind };
})(window);
