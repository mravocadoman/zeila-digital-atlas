import type { BuildStatus, LogImage, NextItem } from "@/lib/builds-core";
import { lastMonths, monthLabel, type BuildStats } from "@/lib/builds";

/*
 * The build log's small parts. They sit on the paper ground (see `.paper` in index.css), so
 * every colour here is navy, ink or a neutral; cyan only ever appears as a filled dot.
 */

/* Status is a word plus a dot, never colour alone. */
const STATUS_DOT: Record<BuildStatus, string> = {
  live: "bg-brand-cyan ring-1 ring-brand-navy/30",
  building: "bg-brand-amber ring-1 ring-brand-navy/30",
  paused: "bg-transparent ring-1 ring-inset ring-muted-foreground",
  retired: "bg-muted-foreground/40",
};
const STATUS_WORD: Record<BuildStatus, string> = {
  live: "Live",
  building: "Building",
  paused: "Paused",
  retired: "Retired",
};

export const StatusTag = ({ status }: { status: BuildStatus }) => (
  <span className="inline-flex items-center gap-2 body-clean text-sm font-semibold text-title">
    <span className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
    {STATUS_WORD[status]}
  </span>
);

/* "4 of 6 done" with a bar. The sentence carries the meaning; the bar just shows it. */
export const ProgressBar = ({ items, className = "" }: { items: NextItem[]; className?: string }) => {
  const done = items.filter((i) => i.done).length;
  return (
    <div className={className}>
      <p className="body-clean text-sm text-foreground mb-1.5">
        <span className="font-semibold text-title">
          {done} of {items.length} done
        </span>{" "}
        on the plan
      </p>
      <div
        className="h-1.5 rounded-full bg-[#e4e1d9] overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={done}
        aria-label={`${done} of ${items.length} planned items done`}
      >
        <div className="h-full rounded-full bg-brand-navy" style={{ width: `${(done / Math.max(1, items.length)) * 100}%` }} />
      </div>
    </div>
  );
};

export const NextList = ({ items }: { items: NextItem[] }) => (
  <ul className="mt-6 space-y-3">
    {items.map((i) => (
      <li key={i.text} className="flex gap-3 items-start body-clean text-base lg:text-lg leading-relaxed">
        {i.done ? (
          <svg viewBox="0 0 20 20" className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="#002138" />
            <path d="M6 10.5l2.6 2.6L14 7.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true">
            <circle cx="10" cy="10" r="9" fill="none" stroke="#55616b" strokeWidth="1.5" />
          </svg>
        )}
        <span className={i.done ? "text-muted-foreground" : "text-foreground"}>
          <span className="sr-only">{i.done ? "Done: " : "Not done yet: "}</span>
          {i.text}
        </span>
      </li>
    ))}
  </ul>
);

/* An image from a log entry: lazy, captioned by its alt text, a click opens it full size. */
export const LogFigure = ({ image }: { image: LogImage }) => (
  <figure className="mt-5">
    <a href={image.src} target="_blank" rel="noopener" className="block group" aria-label={`${image.alt} (open full size)`}>
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-auto rounded-lg border border-border bg-[#e4e1d9] transition-opacity group-hover:opacity-90"
      />
    </a>
    {image.alt && <figcaption className="body-clean text-sm text-muted-foreground mt-2">{image.alt}</figcaption>}
  </figure>
);

/** "Jul", "Oct", and "Jan 26" where a year turns, so the axis says which year it is. */
const axisLabel = (ym: string) => (ym.endsWith("-01") ? `Jan ${ym.slice(2, 4)}` : monthLabel(ym));

/** One project's work per month: bar height = how much changed that month. */
export const ActivityBars = ({ stats, months = 12 }: { stats: BuildStats; months?: number }) => {
  const cols = lastMonths(months);
  const max = Math.max(1, ...cols.map((m) => stats.months[m] ?? 0));
  return (
    <figure aria-label={`Changes per month, last ${months} months`}>
      <div className="flex items-end gap-1 h-24 border-b border-border">
        {cols.map((m) => {
          const n = stats.months[m] ?? 0;
          return (
            <div key={m} className="flex-1 flex flex-col justify-end h-full" title={`${monthLabel(m)} ${m.slice(0, 4)}: ${n} changes`}>
              {n > 0 && <div className="rounded-t-sm bg-brand-navy" style={{ height: `${Math.max(6, (n / max) * 100)}%` }} />}
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1.5">
        {cols.map((m, i) => (
          <span key={m} className="flex-1 body-clean text-xs text-muted-foreground whitespace-nowrap">
            {i % 3 === 0 ? axisLabel(m) : ""}
          </span>
        ))}
      </div>
      <figcaption className="body-clean text-sm text-muted-foreground mt-3">
        Changes per month over the last year. A taller bar is a busier month.
      </figcaption>
    </figure>
  );
};

const shade = (n: number, max: number) => (n ? `rgba(0, 33, 56, ${0.18 + 0.82 * Math.sqrt(n / max)})` : "#e9e6df");

/** Every project against every month: where the work went. */
export const Heatmap = ({ rows, months = 12 }: { rows: { slug: string; title: string; stats: BuildStats }[]; months?: number }) => {
  const cols = lastMonths(months);
  const max = Math.max(1, ...rows.flatMap((r) => cols.map((m) => r.stats.months[m] ?? 0)));
  return (
    <figure aria-label="Where the work went, per project and month">
      <div className="overflow-x-auto -mx-6 px-6 lg:mx-0 lg:px-0">
        <table className="w-full sm:min-w-[560px] border-separate" style={{ borderSpacing: 4 }}>
          <thead>
            <tr>
              <th className="sr-only">Project</th>
              {cols.map((m, i) => (
                <th key={m} scope="col" className={`body-clean font-normal text-xs text-muted-foreground text-left whitespace-nowrap ${i < cols.length - 6 ? "hidden sm:table-cell" : ""}`}>
                  {axisLabel(m)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <th scope="row" className="body-clean font-normal text-sm text-foreground text-left pr-3 whitespace-nowrap w-px">
                  {r.title}
                </th>
                {cols.map((m, i) => {
                  const n = r.stats.months[m] ?? 0;
                  return (
                    <td
                      key={m}
                      title={`${r.title}, ${monthLabel(m)} ${m.slice(0, 4)}: ${n} changes`}
                      className={`h-6 min-w-[22px] rounded ${i < cols.length - 6 ? "hidden sm:table-cell" : ""}`}
                      style={{ background: shade(n, max) }}
                    >
                      <span className="sr-only">{n} changes</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 body-clean text-sm text-muted-foreground">
        <span>
          Each square is one month of one project. Darker means more changed that month.
          <span className="sm:hidden"> Phones show the last six months.</span>
        </span>
        <span className="inline-flex items-center gap-1.5" aria-hidden="true">
          Less
          {[0, 0.1, 0.35, 0.7, 1].map((f) => (
            <span key={f} className="h-3.5 w-3.5 rounded-sm" style={{ background: shade(f * max, max) }} />
          ))}
          More
        </span>
      </figcaption>
    </figure>
  );
};
