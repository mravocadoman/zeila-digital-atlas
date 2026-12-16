import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate, renderBody } from "@/lib/blog";
import { getBuild, getStats } from "@/lib/builds";
import { lastUpdate } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { ActivityBars, LogFigure, NextList, ProgressBar, StatusTag } from "@/components/builds/BuildParts";
import NotFound from "./NotFound";

/*
 * One project's page: a short navy masthead, then the whole log on the paper ground as an
 * editorial changelog (date in the margin, entry beside it), with the facts in a side column.
 */
const BuildProject = () => {
  const { slug = "" } = useParams();
  const build = getBuild(slug);
  const stats = getStats(slug);
  const log = useMemo(() => build?.log.map((e) => ({ ...e, html: renderBody(e.body) })) ?? [], [build]);
  const about = useMemo(() => (build ? renderBody(build.about) : ""), [build]);

  usePageMeta(build ? `${build.title}: build log | Rihards Zeila` : "Page not found | Rihards Zeila", build?.tagline);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);
  if (!build) return <NotFound />;

  const site = build.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const facts: [string, string][] = [
    ["Kind", build.kind],
    ["Started", formatDate(build.started)],
    ["Last update", formatDate(lastUpdate(build))],
    ["Updates logged", String(build.log.length)],
  ];

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <header className="px-6 lg:px-16 pt-28 pb-12 lg:pt-36 lg:pb-16">
          <div className="max-w-5xl mx-auto">
            <Link to="/builds" className="body-clean text-sm text-muted-foreground hover:text-title">
              ← Build log
            </Link>
            <p className="eyebrow mt-6 mb-4">{build.kind}</p>
            <h1 className="heading-elegant text-4xl lg:text-6xl mb-4">{build.title}</h1>
            <p className="body-clean text-muted-foreground text-lg lg:text-xl max-w-2xl leading-relaxed">{build.tagline}</p>
          </div>
        </header>

        <div className="paper px-6 lg:px-16 py-12 lg:py-16">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_15rem] gap-12 lg:gap-16">
            <article className="min-w-0 max-w-[42rem]">
              {stats.shot && (
                <figure className="mb-10">
                  <a href={build.url || undefined} target="_blank" rel="noopener" className="block">
                    <img
                      src={`/builds/${build.slug}/home.jpg`}
                      alt={`The ${build.title} home page`}
                      className="w-full h-auto rounded-lg border border-border bg-[#e4e1d9]"
                      width="1600"
                      height="1000"
                    />
                  </a>
                  {site && <figcaption className="body-clean text-sm text-muted-foreground mt-2">The home page at {site}, as it looks today.</figcaption>}
                </figure>
              )}

              <div
                className="body-clean text-lg lg:text-xl leading-relaxed text-foreground [&_p+p]:mt-4 [&_a]:text-link"
                dangerouslySetInnerHTML={{ __html: about }}
              />

              {build.features.length > 0 && (
                <section className="mt-12">
                  <h2 className="heading-elegant text-2xl lg:text-3xl mb-5">What it does today</h2>
                  <ul className="space-y-2.5">
                    {build.features.map((f) => (
                      <li key={f} className="flex gap-3 body-clean text-base lg:text-lg leading-relaxed">
                        <span className="mt-[0.65em] h-1.5 w-1.5 rounded-full bg-title/50 flex-shrink-0" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {build.next.length > 0 && (
                <section className="mt-12 rounded-lg bg-card border border-border p-6 lg:p-8">
                  <h2 className="heading-elegant text-2xl lg:text-3xl mb-4">What's next</h2>
                  <ProgressBar items={build.next} />
                  <NextList items={build.next} />
                </section>
              )}

              <section className="mt-14" aria-labelledby="log">
                <h2 id="log" className="heading-elegant text-2xl lg:text-3xl mb-2">Log</h2>
                <p className="body-clean text-muted-foreground mb-6">Newest first. Each entry is a day or a week of work.</p>
                <ol>
                  {log.map((e) => (
                    <li key={`${e.date}-${e.title}`} className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)] gap-x-6 gap-y-1 py-7 border-t border-border">
                      <time dateTime={e.date} className="body-clean text-sm font-semibold text-title tabular-nums sm:pt-1.5">
                        {formatDate(e.date)}
                      </time>
                      <div className="min-w-0">
                        <h3 className="heading-elegant text-xl lg:text-2xl leading-snug">{e.title}</h3>
                        <div
                          className="body-clean text-base lg:text-lg leading-relaxed text-foreground mt-2 [&_p+p]:mt-3 [&_a]:text-link"
                          dangerouslySetInnerHTML={{ __html: e.html }}
                        />
                        {e.image && <LogFigure image={e.image} />}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {Object.keys(stats.months).length > 0 && (
                <section className="mt-12 lg:hidden" aria-label="Activity">
                  <ActivityBars stats={stats} />
                </section>
              )}
            </article>

            <aside className="lg:order-none order-first lg:pt-1">
              <div className="lg:sticky lg:top-24 space-y-8">
                <dl className="grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-4">
                  <div>
                    <dt className="body-clean text-sm text-muted-foreground">Status</dt>
                    <dd className="mt-0.5">
                      <StatusTag status={build.status} />
                    </dd>
                  </div>
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="body-clean text-sm text-muted-foreground">{k}</dt>
                      <dd className="body-clean font-semibold text-title mt-0.5">{v}</dd>
                    </div>
                  ))}
                </dl>
                {build.url && (
                  <a
                    href={build.url}
                    target="_blank"
                    rel="noopener"
                    className="inline-block body-clean font-semibold bg-primary text-primary-foreground rounded-md px-4 py-2.5 hover:bg-primary/90 transition-colors"
                  >
                    Visit {site} ↗
                  </a>
                )}
                {Object.keys(stats.months).length > 0 && (
                  <div className="hidden lg:block">
                    <ActivityBars stats={stats} />
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>

        <section className="px-6 lg:px-16 py-14 lg:py-20">
          <div className="max-w-[760px] mx-auto">
            <NewsletterSignup source="builds" compact />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BuildProject;
