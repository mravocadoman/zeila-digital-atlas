import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";

/*
 * The parts every page shares (see "Colour" and "Type system" in CLAUDE.md). Every section opens
 * with the same header: kicker, centred heading, the 48x2px cyan rule, a centred lead line.
 */
export const SectionHeader = ({
  kicker,
  title,
  lead,
  page = false,
  id,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** The page's own masthead: an h1 in the larger size. */
  page?: boolean;
  id?: string;
}) => {
  const H = page ? "h1" : "h2";
  return (
    <header>
      {kicker && <span className="kicker">{kicker}</span>}
      <H id={id} className={page ? "h-page" : "h-section"}>
        {title}
      </H>
      <span className="rule" aria-hidden="true" />
      {lead && <p className="lead">{lead}</p>}
    </header>
  );
};

const Fact = ({ value, label }: { value: string; label: string }) => {
  const { ref, text } = useCountUp(value);
  return (
    <div ref={ref} className="flex flex-col-reverse justify-end px-2 py-6 md:py-7 text-center">
      <dt className="text-[13px] leading-normal text-muted-foreground mt-1">{label}</dt>
      <dd className="font-extrabold text-white text-[28px] md:text-[32px] leading-tight tracking-[-0.03em] tabular-nums">{text}</dd>
    </div>
  );
};

/** A row of figures between two hairlines (the homepage hero, the build log masthead). */
export const FactsRow = ({ facts, className = "" }: { facts: [string, string][]; className?: string }) => (
  <dl
    className={`grid grid-cols-2 ${facts.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"} border-y border-border ${className}`}
  >
    {facts.map(([value, label]) => (
      <Fact key={label} value={value} label={label} />
    ))}
  </dl>
);

/** The closing band: raised panel, a 2px cyan top rule, one action. */
export const CtaBand = ({
  kicker,
  title,
  lead,
  children,
}: {
  kicker?: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) => (
  <div className="rounded-[18px] bg-card border border-brand-edge border-t-2 border-t-brand-cyan px-6 py-12 md:px-12 md:py-16 text-center">
    {kicker && <span className="kicker">{kicker}</span>}
    <h2 className="h-section">{title}</h2>
    {lead && <p className="lead">{lead}</p>}
    <div className="flex flex-wrap justify-center gap-3 mt-8">{children}</div>
  </div>
);

/** One icon at the one size: 18px, 1.5 stroke, cyan, in a 40px ring. Every icon on the site goes through this. */
export const IconTile = ({ icon: Icon, className = "" }: { icon: LucideIcon; className?: string }) => (
  <span className={`icon-tile ${className}`} aria-hidden="true">
    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
  </span>
);

/** A block heading inside a section: icon, left-aligned h3, an optional count. */
export const SubHead = ({ icon, title, count }: { icon: LucideIcon; title: ReactNode; count?: number }) => (
  <div className="flex items-center gap-3.5">
    <IconTile icon={icon} />
    <h3 className="text-xl">
      {title}
      {count !== undefined && <span className="text-muted-foreground font-normal"> ({count})</span>}
    </h3>
  </div>
);

/**
 * The card carousel (case studies, /about's appearances and courses). Native CSS scroll-snap, so trackpad
 * swipes, touch momentum and arrow keys on the focused track work without a library. Three cards at desktop,
 * two on tablet, one with the next peeking in on phones; a "1–3 of 11" count and prev/next buttons below.
 * Every card is in the DOM and reachable by scrolling, so nothing depends on the buttons or on animation.
 */
const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export const Rail = ({
  label,
  noun,
  children,
  className = "",
}: {
  /** Accessible name of the track, e.g. "Guest appearances". */
  label: string;
  /** Singular, for the buttons: "Previous appearance". */
  noun: string;
  children: ReactNode;
  className?: string;
}) => {
  const items = Children.toArray(children);
  const n = items.length;
  const track = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(0);
  const [perView, setPerView] = useState(1);
  const [atEnd, setAtEnd] = useState(n <= 1);

  const step = () => {
    const el = track.current;
    if (!el?.firstElementChild) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    return el.firstElementChild.getBoundingClientRect().width + gap;
  };

  const measure = useCallback(() => {
    const el = track.current;
    const s = step();
    if (!el || !s) return;
    const gap = s - el.firstElementChild!.getBoundingClientRect().width;
    const view = Math.max(1, Math.round((el.clientWidth + gap) / s));
    const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
    setPerView(view);
    setAtEnd(end);
    setFirst(end ? Math.max(0, n - view) : Math.min(n - 1, Math.round(el.scrollLeft / s)));
  }, [n]);

  useEffect(() => {
    measure();
    const el = track.current;
    el?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const go = (dir: 1 | -1) => {
    track.current?.scrollBy({ left: dir * step(), behavior: scrollBehavior() });
  };

  const last = Math.min(first + perView, n);
  const arrow =
    "absolute top-1/2 -translate-y-1/2 z-10 h-11 w-11 grid place-items-center rounded-full border border-brand-outline bg-background text-white hover:border-white disabled:opacity-0 disabled:pointer-events-none transition-[opacity,border-color]";

  return (
    <div className={className}>
      <div className="relative">
      <div
        ref={track}
        tabIndex={0}
        role="region"
        aria-label={`${label}, scroll horizontally`}
        className="flex gap-7 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <div
            key={i}
            className="snap-start shrink-0 basis-[86%] sm:basis-[calc((100%_-_1.75rem)/2)] lg:basis-[calc((100%_-_3.5rem)/3)]"
          >
            {item}
          </div>
        ))}
      </div>

      <button type="button" onClick={() => go(-1)} disabled={first <= 0} aria-label={`Previous ${noun}`} className={`${arrow} -left-3 md:-left-[22px]`}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => go(1)} disabled={atEnd} aria-label={`Next ${noun}`} className={`${arrow} -right-3 md:-right-[22px]`}>
        <ChevronRight className="h-5 w-5" />
      </button>
      </div>

      <p className="mt-6 text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {first + 1}
        {last - first > 1 ? `–${last}` : ""} of {n}
      </p>
    </div>
  );
};
