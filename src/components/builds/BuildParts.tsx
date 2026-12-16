import type { BuildStatus } from "@/lib/builds-core";
import { lastMonths, monthLabel, type BuildStats } from "@/lib/builds";

const STATUS_STYLE: Record<BuildStatus, string> = {
  live: "bg-[#03c3f8] text-[#020d1c]",
  building: "bg-[#f5a524] text-[#020d1c]",
  paused: "bg-white/10 text-white/70",
  retired: "bg-white/5 text-white/50",
};

export const StatusPill = ({ status }: { status: BuildStatus }) => (
  <span className={`numeral inline-block rounded-full px-3 py-1 text-[11px] uppercase tracking-widest ${STATUS_STYLE[status]}`}>
    {status}
  </span>
);

/** One project's work per month: bar height = how much changed that month. */
export const ActivityBars = ({ stats, months = 18 }: { stats: BuildStats; months?: number }) => {
  const cols = lastMonths(months);
  const max = Math.max(1, ...cols.map((m) => stats.months[m] ?? 0));
  return (
    <figure aria-label="Work per month, last 18 months">
      <div className="flex items-end gap-1 h-28">
        {cols.map((m) => {
          const n = stats.months[m] ?? 0;
          return (
            <div key={m} className="flex-1 flex flex-col justify-end h-full" title={`${monthLabel(m)} ${m.slice(0, 4)}: ${n} changes`}>
              <div className="rounded-sm bg-[#03c3f8]" style={{ height: n ? `${Math.max(4, (n / max) * 100)}%` : "2px", opacity: n ? 1 : 0.15 }} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-2">
        {cols.map((m, i) => (
          <span key={m} className="flex-1 text-center body-clean text-[10px] text-muted-foreground">
            {i % 3 === 0 ? monthLabel(m) : ""}
          </span>
        ))}
      </div>
      <figcaption className="body-clean text-xs text-muted-foreground mt-2">
        How much changed each month. Taller means a busier month.
      </figcaption>
    </figure>
  );
};

/** Every project against every month: where the work went. */
export const Heatmap = ({ rows, months = 18 }: { rows: { slug: string; title: string; stats: BuildStats }[]; months?: number }) => {
  const cols = lastMonths(months);
  const max = Math.max(1, ...rows.flatMap((r) => cols.map((m) => r.stats.months[m] ?? 0)));
  return (
    <figure className="overflow-x-auto" aria-label="Where the work went, per project and month">
      <table className="w-full border-separate" style={{ borderSpacing: 3 }}>
        <thead>
          <tr>
            <th />
            {cols.map((m, i) => (
              <th key={m} className="body-clean font-normal text-[10px] text-muted-foreground">
                {i % 3 === 0 ? monthLabel(m) : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.slug}>
              <td className="body-clean text-xs text-muted-foreground pr-3 whitespace-nowrap w-px">{r.title}</td>
              {cols.map((m) => {
                const n = r.stats.months[m] ?? 0;
                return (
                  <td
                    key={m}
                    title={`${r.title}, ${monthLabel(m)} ${m.slice(0, 4)}: ${n} changes`}
                    className="h-5 min-w-[14px] rounded-sm"
                    style={{ background: n ? `rgba(3,195,248,${0.2 + 0.8 * Math.sqrt(n / max)})` : "rgba(255,255,255,0.05)" }}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="body-clean text-xs text-muted-foreground mt-2">
        Brighter squares mean more work that month.
      </figcaption>
    </figure>
  );
};
