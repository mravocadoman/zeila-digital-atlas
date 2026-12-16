/*
 * Build log core: parses src/content/builds/<slug>.md (copied from the Obsidian vault by
 * scripts/sync-builds.mjs). Import-free, erasable TypeScript, so Node runs it as is for
 * src/lib/builds-core.test.ts and the sync script.
 */

export const STATUSES = ["live", "building", "paused", "retired"] as const;
export type BuildStatus = (typeof STATUSES)[number];

export type LogEntry = { date: string; title: string; body: string };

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

  // Body: an optional "# Title" line, the about text, "## Features", "## Log" with "### date · title" entries.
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
  const log = section("Log")
    .split(/^### /m)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const [head, ...rest] = chunk.split("\n");
      const hm = head.match(/^(\d{4}-\d{2}-\d{2})\s*[·|:-]\s*(.+)$/);
      if (!hm) throw new Error(`${slug}: bad log heading "${head}"`);
      return { date: hm[1], title: hm[2].trim(), body: rest.join("\n").trim() };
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
    log,
  };
};

export const lastUpdate = (b: Build) => b.log[0]?.date ?? b.started;

/** Live first, then most recently updated. */
export const sortBuilds = (list: Build[]): Build[] =>
  [...list].sort(
    (a, b) =>
      STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || lastUpdate(b).localeCompare(lastUpdate(a)),
  );

/** Words that must never reach the public site (owner's rule: no hint of the print-on-demand shops). */
export const FORBIDDEN = /starfleet|star ?maps?|garage|portrait|canvas|poster|wizard|galactic|rockstar|star trek|star wars|hogwarts|franchise|—/i;
