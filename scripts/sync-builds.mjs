// Copies the public build logs from the Obsidian vault into the site and recomputes the
// activity numbers from local git. The vault (~/Documents/Obsidian Vault/builds) is the one
// source; files with `public: true` come here, every other file stays private.
//
//   node scripts/sync-builds.mjs            copy + stats
//   node scripts/sync-builds.mjs --shots    also re-screenshot each live site into public/builds/<slug>/home.jpg
//
// Runs on Rihards' Mac only: CI has neither the vault nor the other repos, so the copies and
// stats.json are committed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseBuild, FORBIDDEN } from "../src/lib/builds-core.ts";

const HOME = os.homedir();
const VAULT = path.join(HOME, "Documents/Obsidian Vault/builds");
const REPOS = path.join(HOME, "Claude code repos");
const SITE = path.resolve(import.meta.dirname, "..");
const OUT = path.join(SITE, "src/content/builds");
const shots = process.argv.includes("--shots");

const meta = (raw) =>
  Object.fromEntries(
    (raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "")
      .split("\n")
      .map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]),
  );

// Commits per month across a project's folders; worktrees of one repo share hashes, so dedupe.
// `paths` counts only what touched those files, for a project that lives inside a bigger repo (the ad studio).
const months = (repos, paths) => {
  const seen = new Set();
  const out = {};
  for (const r of repos) {
    const dir = r.startsWith("~/") ? path.join(HOME, r.slice(2)) : path.join(REPOS, r);
    let log = "";
    try {
      log = execFileSync("git", ["-C", dir, "log", "--all", "--no-merges", "--format=%H %as", "--", ...paths], { encoding: "utf8" });
    } catch {
      continue; // not a git folder
    }
    for (const line of log.split("\n").filter(Boolean)) {
      const [h, d] = line.split(" ");
      if (seen.has(h)) continue;
      seen.add(h);
      out[d.slice(0, 7)] = (out[d.slice(0, 7)] || 0) + 1;
    }
  }
  return out;
};

fs.mkdirSync(OUT, { recursive: true });
const stats = {};
const kept = new Set();
for (const file of fs.readdirSync(VAULT).filter((f) => f.endsWith(".md") && !f.startsWith("_"))) {
  const raw = fs.readFileSync(path.join(VAULT, file), "utf8");
  const m = meta(raw);
  if (m.public !== "true") continue;
  const slug = m.slug || file.slice(0, -3);
  const b = parseBuild(slug, raw); // throws on a malformed file
  // Check everything a visitor sees, not the local folder names.
  const visible = raw.replace(/^(repos|repo|paths):.*$/gm, "");
  const hit = visible.match(FORBIDDEN);
  if (hit) throw new Error(`${file}: "${hit[0]}" must not reach the public site`);
  // The copy ships in the JS bundle, so the local folder names (repo, repos, paths) stay behind.
  fs.writeFileSync(path.join(OUT, `${slug}.md`), raw.replace(/^(repos|repo|paths):.*\n/gm, ""));
  kept.add(`${slug}.md`);
  const list = (v) => (v || "").split(",").map((s) => s.trim()).filter(Boolean);
  stats[slug] = { months: months(list(m.repos), list(m.paths)) };

  // Hand-made covers: this site's 2025 vs today image, and the main portrait store's abstract card
  // (its live site shows the real store name, which stays private).
  if (shots && b.url && b.status === "live" && !["rihardszeila", "sci-fi-portraits"].includes(slug)) {
    const dir = path.join(SITE, "public/builds", slug);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "builds-"));
    try {
      execFileSync("node", [path.join(SITE, "scripts/shoot.mjs"), b.url, tmp, "1280", "800"], { stdio: "ignore", timeout: 60000 });
      execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "70", "--resampleWidth", "960",
        path.join(tmp, "shot-1280-00.png"), "--out", path.join(dir, "home.jpg")], { stdio: "ignore" });
      console.log("shot", slug);
    } catch (e) {
      console.warn("no screenshot for", slug, e.message);
    }
  }
}
for (const slug of Object.keys(stats))
  stats[slug].shot = fs.existsSync(path.join(SITE, "public/builds", slug, "home.jpg"));
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".md") && !kept.has(f)) fs.rmSync(path.join(OUT, f));
fs.writeFileSync(path.join(OUT, "stats.json"), JSON.stringify(stats, null, 1) + "\n");
console.log(`synced ${kept.size} public builds`);
