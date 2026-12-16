import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate } from "@/lib/blog";
import { getBuilds, getStats } from "@/lib/builds";
import { lastUpdate, type Build } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { BuildCard, Heatmap, ProgressBar, StatusTag } from "@/components/builds/BuildParts";
import { FactsRow, SectionHeader } from "@/components/system";

const DESCRIPTION =
  "Everything I'm building, in the open: what each project is, what it can do today and what changed, in plain words.";

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const monthHeading = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

/** A project with a public site: its screenshot leads. */
const SiteCard = ({ b }: { b: Build }) => (
  <BuildCard
    slug={b.slug}
    name={b.title}
    title={b.title}
    text={b.tagline}
    more="Open the log"
    meta={`${b.kind} · ${b.log.length} updates, last on ${formatDate(lastUpdate(b))}`}
  >
    <div className="mt-3">
      <StatusTag status={b.status} />
    </div>
    {b.next.length > 0 && <ProgressBar items={b.next} className="mt-3 max-w-xs" />}
  </BuildCard>
);

/** A private tool: no site to show, so a row. */
const ToolRow = ({ b }: { b: Build }) => (
  <li>
    <Link
      to={`/builds/${b.slug}`}
      className="group grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2 py-6 border-t border-border"
    >
      <div>
        <h3 className="text-[19px] group-hover:underline underline-offset-4 decoration-1">{b.title}</h3>
        <p className="text-[15px] text-foreground leading-relaxed mt-1">{b.tagline}</p>
        {b.next.length > 0 && <ProgressBar items={b.next} className="mt-3 max-w-xs" />}
      </div>
      <div className="flex sm:flex-col sm:items-end gap-x-4 gap-y-1 items-center">
        <StatusTag status={b.status} />
        <span className="text-[13px] text-muted-foreground">
          {b.log.length} updates, last {shortDate(lastUpdate(b))}
        </span>
      </div>
    </Link>
  </li>
);

const Builds = () => {
  usePageMeta("Build log | Rihards Zeila", DESCRIPTION);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const builds = getBuilds();
  const sites = builds.filter((b) => getStats(b.slug).shot);
  const tools = builds.filter((b) => !getStats(b.slug).shot);
  const latest = builds
    .flatMap((b) => b.log.slice(0, 3).map((e) => ({ ...e, slug: b.slug, project: b.title })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const months = [...new Set(latest.map((e) => monthHeading(e.date)))];
  const updates = builds.reduce((n, b) => n + b.log.length, 0);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <header className="container pt-[128px] md:pt-[168px]">
          <SectionHeader page kicker="Building in public" title="Build log" lead={DESCRIPTION} />
          <FactsRow
            className="mt-14"
            facts={[
              [String(builds.length), "projects"],
              [String(builds.filter((b) => b.status === "live").length), "live now"],
              [String(updates), "updates logged"],
            ]}
          />
        </header>

        <section className="container section" aria-labelledby="projects">
          <SectionHeader id="projects" kicker="Projects" title="Projects with a public site" lead="Live first, then the most recently changed." />
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-14">
            {sites.map((b) => (
              <SiteCard key={b.slug} b={b} />
            ))}
          </div>
        </section>

        {tools.length > 0 && (
          <section className="container section" aria-labelledby="tools">
            <SectionHeader id="tools" kicker="Tools" title="Private tools" lead="Built for my own work, so there is no site to show." />
            <ul className="mt-14 border-b border-border">
              {tools.map((b) => (
                <ToolRow key={b.slug} b={b} />
              ))}
            </ul>
          </section>
        )}

        <section className="container section" aria-labelledby="latest">
          <SectionHeader id="latest" kicker="Changelog" title="Latest updates" lead="The newest changes across every project, newest first." />
          <div className="mt-14">
            {months.map((month) => (
              <div key={month} className="mb-10 last:mb-0">
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-3">{month}</h3>
                <ol className="border-b border-border">
                  {latest
                    .filter((e) => monthHeading(e.date) === month)
                    .map((e) => (
                      <li key={`${e.slug}-${e.date}-${e.title}`} className="border-t border-border">
                        <Link to={`/builds/${e.slug}`} className="group grid grid-cols-[4.5rem_minmax(0,1fr)] md:grid-cols-[8rem_minmax(0,1fr)_auto] gap-x-7 py-4 items-baseline">
                          <time dateTime={e.date} className="text-[13px] text-muted-foreground tabular-nums">
                            {shortDate(e.date)}
                          </time>
                          <span className="font-semibold text-white leading-snug group-hover:underline underline-offset-4 decoration-1">{e.title}</span>
                          <span className="col-start-2 md:col-start-auto text-[13px] text-muted-foreground mt-0.5 md:mt-0">{e.project}</span>
                        </Link>
                      </li>
                    ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        <section className="container section" aria-labelledby="where">
          <SectionHeader id="where" kicker="Activity" title="Where the work went" lead="The last twelve months, counted from each project's own history." />
          <div className="mt-14">
            <Heatmap rows={builds.map((b) => ({ slug: b.slug, title: b.title, stats: getStats(b.slug) }))} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Builds;
