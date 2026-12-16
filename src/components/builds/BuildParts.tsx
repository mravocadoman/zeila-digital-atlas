import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { BuildStatus, LogImage, NextItem } from "@/lib/builds-core";
import { getStats, lastMonths, monthLabel, type BuildStats } from "@/lib/builds";

/*
 * The build log's small parts, on the black ground. White and greys carry the data; cyan is
 * only the "live" dot and the "→" links.
 */

/* Status is a word plus a dot, never colour alone. */
const STATUS_DOT: Record<BuildStatus, string> = {
  live: "bg-brand-cyan",
  building: "bg-white",
  paused: "bg-transparent ring-1 ring-inset ring-muted-foreground",
  retired: "bg-brand-outline",
};
const STATUS_WORD: Record<BuildStatus, string> = {
  live: "Live",
  building: "Building",
  paused: "Paused",
  retired: "Retired",
};

export const StatusTag = ({ status }: { status: BuildStatus }) => (
  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-white">
    <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
    {STATUS_WORD[status]}
  </span>
);

/** The first sentence of a log entry, as plain text, for a card. */
export const excerpt = (md: string, max = 120) => {
  const text = (md.split(/\n\s*\n/)[0] ?? "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const first = text.match(/^.+?[.!?](\s|$)/)?.[0].trim() ?? text;
  return first.length <= max ? first : `${first.slice(0, first.lastIndexOf(" ", max))}…`;
};

/**
 * The image card of the build log and the homepage band: the project's screenshot (or its name
 * when it has no public site), a title, one line, the "→" link and a meta line under a hairline.
 */
export const BuildCard = ({
  slug,
  name,
  title,
  text,
  more,
  meta,
  children,
}: {
  slug: string;
  name: string;
  title: string;
  text: string;
  more: string;
  meta: string;
  children?: ReactNode;
}) => (
  <Link to={`/builds/${slug}`} className="group flex flex-col">
    <div className="frame">
      {getStats(slug).shot ? (
        <img
          src={`/builds/${slug}/home.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="h-full w-full grid place-items-center">
          <span className="font-extrabold text-white text-2xl tracking-[-0.02em] border-2 border-white rounded-xl px-5 py-2">{name}</span>
        </div>
      )}
    </div>
    <h3 className="text-[19px] leading-snug mt-5 mb-1.5">{title}</h3>
    <p className="text-[14.5px] leading-relaxed text-foreground flex-1">{text}</p>
    {children}
    <span className="more mt-3 group-hover:underline underline-offset-4">→ {more}</span>
    <span className="block border-t border-border mt-[18px] pt-3 text-xs italic text-muted-foreground">{meta}</span>
  </Link>
);

/* "4 of 6 done" with a bar. The sentence carries the meaning; the bar just shows it. */
export const ProgressBar = ({ items, className = "" }: { items: NextItem[]; className?: string }) => {
  const done = items.filter((i) => i.done).length;
  return (
    <div className={className}>
      <p className="text-[13px] text-foreground mb-1.5">
        <span className="font-semibold text-white">
          {done} of {items.length} done
        </span>{" "}
        on the plan
      </p>
      <div
        className="h-1 rounded-full bg-brand-edge overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={done}
        aria-label={`${done} of ${items.length} planned items done`}
      >
        <div className="h-full rounded-full bg-white" style={{ width: `${(done / Math.max(1, items.length)) * 100}%` }} />
      </div>
    </div>
  );
};

export const NextList = ({ items }: { items: NextItem[] }) => (
  <ul className="mt-6 space-y-3">
    {items.map((i) => (
      <li key={i.text} className="flex gap-3 items-start text-[15px] leading-relaxed">
        {i.done ? (
          <svg viewBox="0 0 20 20" className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="#fff" />
            <path d="M6 10.5l2.6 2.6L14 7.5" fill="none" stroke="#060609" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 20 20" className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true">
            <circle cx="10" cy="10" r="9" fill="none" stroke="#a3a3a3" strokeWidth="1.5" />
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
        className="w-full h-auto rounded-[10px] border border-border bg-card transition-opacity group-hover:opacity-90"
      />
    </a>
    {image.alt && <figcaption className="text-[13px] text-muted-foreground mt-2">{image.alt}</figcaption>}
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
      <div className="flex items-end gap-1 h-24 border-b border-brand-edge">
        {cols.map((m) => {
          const n = stats.months[m] ?? 0;
          return (
            <div key={m} className="flex-1 flex flex-col justify-end h-full" title={`${monthLabel(m)} ${m.slice(0, 4)}: ${n} changes`}>
              {n > 0 && <div className="rounded-t-sm bg-foreground" style={{ height: `${Math.max(6, (n / max) * 100)}%` }} />}
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1.5">
        {cols.map((m, i) => (
          <span key={m} className="flex-1 text-xs text-muted-foreground whitespace-nowrap">
            {i % 3 === 0 ? axisLabel(m) : ""}
          </span>
        ))}
      </div>
      <figcaption className="text-[13px] text-muted-foreground mt-3">
        Changes per month over the last year. A taller bar is a busier month.
      </figcaption>
    </figure>
  );
};

const shade = (n: number, max: number) => (n ? `rgba(255, 255, 255, ${0.24 + 0.76 * Math.sqrt(n / max)})` : "#23232e");

/** Every project against every month: where the work went. */
export const Heatmap = ({ rows, months = 12 }: { rows: { slug: string; title: string; stats: BuildStats }[]; months?: number }) => {
  const cols = lastMonths(months);
  const max = Math.max(1, ...rows.flatMap((r) => cols.map((m) => r.stats.months[m] ?? 0)));
  return (
    <figure aria-label="Where the work went, per project and month">
      <div className="overflow-x-auto -mx-8 px-8 lg:mx-0 lg:px-0">
        <table className="w-full sm:min-w-[560px] border-separate" style={{ borderSpacing: 4 }}>
          <thead>
            <tr>
              <th className="sr-only">Project</th>
              {cols.map((m, i) => (
                <th key={m} scope="col" className={`font-normal text-xs text-muted-foreground text-left whitespace-nowrap ${i < cols.length - 6 ? "hidden sm:table-cell" : ""}`}>
                  {axisLabel(m)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <th scope="row" className="font-normal text-[13px] text-foreground text-left pr-3 whitespace-nowrap w-px">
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
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-[13px] text-muted-foreground">
        <span>
          Each square is one month of one project. Brighter means more changed that month.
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
