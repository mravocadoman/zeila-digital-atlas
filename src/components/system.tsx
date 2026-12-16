import type { ReactNode } from "react";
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
