import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate } from "@/lib/blog";
import { getBuilds, getStats } from "@/lib/builds";
import { lastUpdate, type Build } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Heatmap, ProgressBar, StatusTag } from "@/components/builds/BuildParts";

const DESCRIPTION =
  "Everything I'm building, in the open: what each project is, what it can do today and what changed, in plain words.";

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const monthHeading = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

/** A project with a public site: its screenshot leads. */
const SiteCard = ({ b }: { b: Build }) => (
  <Link to={`/builds/${b.slug}`} className="group block">
    <div className="overflow-hidden rounded-lg border border-border bg-[#e4e1d9] aspect-[16/10]">
      <img
        src={`/builds/${b.slug}/home.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
    <div className="flex items-center justify-between gap-3 mt-4 mb-1.5">
      <span className="body-clean text-sm text-muted-foreground">{b.kind}</span>
      <StatusTag status={b.status} />
    </div>
    <h3 className="heading-elegant text-2xl group-hover:underline underline-offset-4 decoration-1">{b.title}</h3>
    <p className="body-clean text-foreground leading-relaxed mt-1.5">{b.tagline}</p>
    {b.next.length > 0 && <ProgressBar items={b.next} className="mt-4 max-w-xs" />}
    <p className="body-clean text-sm text-muted-foreground mt-3">
      {b.log.length} updates, last on {formatDate(lastUpdate(b))}
    </p>
  </Link>
);

/** A private tool: no site to show, so a row. */
const ToolRow = ({ b }: { b: Build }) => (
  <li>
    <Link
      to={`/builds/${b.slug}`}
      className="group grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-1 py-5 border-t border-border"
    >
      <div>
        <h3 className="heading-elegant text-xl group-hover:underline underline-offset-4 decoration-1">{b.title}</h3>
        <p className="body-clean text-foreground leading-relaxed mt-1">{b.tagline}</p>
        {b.next.length > 0 && <ProgressBar items={b.next} className="mt-3 max-w-xs" />}
      </div>
      <div className="flex sm:flex-col sm:items-end gap-x-4 gap-y-1 items-center">
        <StatusTag status={b.status} />
        <span className="body-clean text-sm text-muted-foreground">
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
        <header className="px-6 lg:px-16 pt-28 pb-12 lg:pt-36 lg:pb-16">
          <div className="max-w-6xl mx-auto">
            <span className="eyebrow block mb-4">Building in public</span>
            <h1 className="heading-elegant text-4xl lg:text-6xl mb-6">Build log</h1>
            <p className="body-clean text-muted-foreground text-lg lg:text-xl max-w-2xl leading-relaxed">{DESCRIPTION}</p>
            <dl className="flex flex-wrap gap-x-12 gap-y-6 mt-10">
              {[
                [builds.length, "projects"],
                [builds.filter((b) => b.status === "live").length, "live now"],
                [updates, "updates logged"],
              ].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="body-clean text-sm text-muted-foreground mt-1">{label}</dt>
                  <dd className="numeral text-3xl lg:text-4xl">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <div className="paper">
          <section className="px-6 lg:px-16 py-14 lg:py-20" aria-labelledby="latest">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[16rem_minmax(0,1fr)] gap-8 lg:gap-16">
              <div>
                <h2 id="latest" className="heading-elegant text-2xl lg:text-3xl">Latest updates</h2>
                <p className="body-clean text-muted-foreground mt-3 leading-relaxed">
                  The newest changes across every project, newest first.
                </p>
              </div>
              <div className="max-w-[44rem]">
                {months.map((month) => (
                  <div key={month} className="mb-8 last:mb-0">
                    <h3 className="body-clean text-sm font-semibold text-muted-foreground mb-1">{month}</h3>
                    <ol>
                      {latest
                        .filter((e) => monthHeading(e.date) === month)
                        .map((e) => (
                          <li key={`${e.slug}-${e.date}-${e.title}`} className="border-t border-border">
                            <Link
                              to={`/builds/${e.slug}`}
                              className="group grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 py-4"
                            >
                              <time dateTime={e.date} className="body-clean text-sm font-semibold text-title tabular-nums pt-1">
                                {shortDate(e.date)}
                              </time>
                              <span>
                                <span className="block heading-elegant text-title text-lg leading-snug group-hover:underline underline-offset-4 decoration-1">
                                  {e.title}
                                </span>
                                <span className="block body-clean text-sm text-muted-foreground mt-0.5">{e.project}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="px-6 lg:px-16 py-14 lg:py-20 section-rule" aria-labelledby="projects">
            <div className="max-w-6xl mx-auto">
              <h2 id="projects" className="heading-elegant text-2xl lg:text-3xl mb-2">Projects with a public site</h2>
              <p className="body-clean text-muted-foreground mb-10">Live first, then the most recently changed.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
                {sites.map((b) => (
                  <SiteCard key={b.slug} b={b} />
                ))}
              </div>

              {tools.length > 0 && (
                <>
                  <h2 className="heading-elegant text-2xl lg:text-3xl mt-20 mb-2">Private tools</h2>
                  <p className="body-clean text-muted-foreground mb-6">Built for my own work, so there is no site to show.</p>
                  <ul className="border-b border-border">
                    {tools.map((b) => (
                      <ToolRow key={b.slug} b={b} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>

          <section className="px-6 lg:px-16 py-14 lg:py-20 section-rule" aria-labelledby="where">
            <div className="max-w-6xl mx-auto">
              <h2 id="where" className="heading-elegant text-2xl lg:text-3xl mb-2">Where the work went</h2>
              <p className="body-clean text-muted-foreground mb-8">The last twelve months, counted from each project's own history.</p>
              <Heatmap rows={builds.map((b) => ({ slug: b.slug, title: b.title, stats: getStats(b.slug) }))} />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Builds;
