/*
 * Build log core: parses src/content/builds/<slug>.md (copied from the Obsidian vault by
 * scripts/sync-builds.mjs). Import-free, erasable TypeScript, so Node runs it as is for
 * src/lib/builds-core.test.ts and the sync script.
 */

export const STATUSES = ["live", "building", "paused", "retired"] as const;
export type BuildStatus = (typeof STATUSES)[number];

export type LogImage = { src: string; alt: string };
export type LogEntry = { date: string; title: string; body: string; image?: LogImage };
export type NextItem = { text: string; done: boolean };

export type Build = {
  slug: string;
  title: string;
  status: BuildStatus;
  kind: string;
  url: string;
  started: string;
  tagline: string;
  about: string; // Markdown
  features: string[];
  next: NextItem[]; // the optional "## Next" progress tracker, in file order
  log: LogEntry[]; // newest first
};

const REQUIRED = ["title", "status", "kind", "started", "tagline"] as const;

export const parseBuild = (slug: string, raw: string): Build => {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const line of (m?.[1] ?? "").split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const k of REQUIRED) if (!meta[k]) throw new Error(`${slug}: missing ${k}`);
  if (!STATUSES.includes(meta.status as BuildStatus)) throw new Error(`${slug}: unknown status ${meta.status}`);

  // Body: an optional "# Title" line, the about text, "## Features", an optional "## Next" of
  // "- [x] done" / "- [ ] not yet" lines, and "## Log" with "### date · title" entries.
  const body = (m?.[2] ?? "").replace(/^#\s.*\n/m, "");
  const section = (name: string) => {
    const s = body.match(new RegExp(`^## ${name}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
    return s ? s[1].trim() : "";
  };
  const about = body.split(/^## /m)[0].trim();
  const features = section("Features")
    .split("\n")
    .map((l) => l.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean);
  const next = section("Next")
    .split("\n")
    .map((l) => l.match(/^[-*]\s+\[([ xX])\]\s+(.+)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => ({ text: m[2].trim(), done: m[1] !== " " }));
  // One image per entry, on its own line, and only from this project's folder in public/builds/.
  const image = (body: string): { body: string; image?: LogImage } => {
    const im = body.match(/^!\[([^\]]*)\]\(([^)\s]+)\)[ \t]*$/m);
    if (!im) return { body };
    if (!im[2].startsWith(`/builds/${slug}/`)) throw new Error(`${slug}: image must live in /builds/${slug}/, got ${im[2]}`);
    return { body: body.replace(im[0], "").replace(/\n{3,}/g, "\n\n").trim(), image: { src: im[2], alt: im[1].trim() } };
  };
  const log = section("Log")
    .split(/^### /m)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const [head, ...rest] = chunk.split("\n");
      const hm = head.match(/^(\d{4}-\d{2}-\d{2})\s*[·|:-]\s*(.+)$/);
      if (!hm) throw new Error(`${slug}: bad log heading "${head}"`);
      return { date: hm[1], title: hm[2].trim(), ...image(rest.join("\n").trim()) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    slug,
    title: meta.title,
    status: meta.status as BuildStatus,
    kind: meta.kind,
    url: meta.url || "",
    started: meta.started,
    tagline: meta.tagline,
    about,
    features,
    next,
    log,
  };
};

export const lastUpdate = (b: Build) => b.log[0]?.date ?? b.started;

/** This site's own log: the visitor is already on it, so it always goes last (Rihards, 2026-12-16). */
export const SELF = "rihardszeila";

/** Live first, then most recently updated; this site's own log last. */
export const sortBuilds = (list: Build[]): Build[] =>
  [...list].sort(
    (a, b) =>
      Number(a.slug === SELF) - Number(b.slug === SELF) ||
      STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) ||
      lastUpdate(b).localeCompare(lastUpdate(a)),
  );

/**
 * Words that must never reach the public site. The print-on-demand stores are public since 2026-12-16
 * (Rihards: "add the POD stores to the build log"), so portrait, canvas and poster pass, and so do the
 * non-franchise brand names. The franchise-themed stores go by alias only ("sci-fi crew", "space-saga",
 * "wizard-school"): never their real names, the franchises, characters or houses. "wizard-school" is the
 * alias, so only a bare "wizard" is blocked. Star Maps is a separate product and stays private.
 */
export const FORBIDDEN =
  /starfleet|star ?maps?|garage|wizard(?!-school)|galactic|star ?trek|star ?wars|hogwarts|franchise|trekkie|\bjedi\b|\bsith\b|\benterprise\b|deep space nine|next generation|strange new worlds|stargate|battlestar|klingon|vulcan|spock|picard|quidditch|gryffindor|slytherin|hufflepuff|ravenclaw|lightsaber|mandalorian|wookiee|—/i;
