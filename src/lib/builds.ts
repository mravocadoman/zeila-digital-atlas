import { parseBuild, sortBuilds } from "./builds-core";
import statsJson from "@/content/builds/stats.json";

/* Build logs are src/content/builds/<slug>.md, copied from the vault by scripts/sync-builds.mjs. */
const files = import.meta.glob("/src/content/builds/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const builds = sortBuilds(
  Object.entries(files).map(([p, raw]) => parseBuild(p.slice(p.lastIndexOf("/") + 1, -".md".length), raw)),
);

export type BuildStats = { months: Record<string, number>; shot?: boolean };
const stats = statsJson as Record<string, BuildStats>;

export const getBuilds = () => builds;
export const getBuild = (slug: string) => builds.find((b) => b.slug === slug);
export const getStats = (slug: string): BuildStats => stats[slug] ?? { months: {} };

/** The last `n` calendar months, oldest first, as YYYY-MM. */
export const lastMonths = (n: number, now = new Date()) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

export const monthLabel = (ym: string) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short" });
