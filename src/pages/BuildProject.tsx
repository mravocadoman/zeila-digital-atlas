import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate, renderBody } from "@/lib/blog";
import { getBuild, getStats } from "@/lib/builds";
import { lastUpdate } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { SectionHeader } from "@/components/system";
import { ActivityBars, LogFigure, NextList, ProgressBar, StatusTag } from "@/components/builds/BuildParts";
import NotFound from "./NotFound";

/*
 * One project's page: the centred masthead, then the whole log as a changelog (date in the
 * margin, entry beside it), with the facts in a side column.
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
        <header className="container pt-[128px] md:pt-[168px]">
          <Link to="/builds" className="more">
            ← Build log
          </Link>
          <div className="mt-8">
            <SectionHeader page kicker={build.kind} title={build.title} lead={build.tagline} />
          </div>
        </header>

        <div className="container mt-16">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_14rem] gap-12 lg:gap-16">
            <article className="min-w-0 max-w-[42rem]">
              {stats.shot && (
                <figure className="mb-10">
                  <a href={build.url || undefined} target="_blank" rel="noopener" className="block">
                    <img
                      src={`/builds/${build.slug}/home.jpg`}
                      alt={build.url ? `The ${build.title} home page` : build.title}
                      className="w-full h-auto rounded-[10px] border border-border bg-card"
                      width="1600"
                      height="1000"
                    />
                  </a>
                  {site && <figcaption className="text-[13px] text-muted-foreground mt-2">The home page at {site}, as it looks today.</figcaption>}
                </figure>
              )}

              <div
                className="text-[17px] leading-relaxed text-foreground [&_p+p]:mt-4 [&_a]:text-link"
                dangerouslySetInnerHTML={{ __html: about }}
              />

              {build.features.length > 0 && (
                <section className="mt-12">
                  <h2 className="text-2xl lg:text-[28px] mb-5">What it does today</h2>
                  <ul className="space-y-2.5">
                    {build.features.map((f) => (
                      <li key={f} className="flex gap-3 text-[15px] leading-relaxed">
                        <span className="text-muted-foreground" aria-hidden="true">–</span>
                        <span>{/^[^:]{2,32}: /.test(f) ? (
                          <>
                            <b className="font-semibold text-white">{f.slice(0, f.indexOf(": ") + 1)}</b>
                            {f.slice(f.indexOf(": ") + 1)}
                          </>
                        ) : (
                          f
                        )}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {build.next.length > 0 && (
                <section className="mt-12 panel p-6 lg:p-8">
                  <h2 className="text-2xl lg:text-[28px] mb-4">What's next</h2>
                  <ProgressBar items={build.next} />
                  <NextList items={build.next} />
                </section>
              )}

              <section className="mt-14" aria-labelledby="log">
                <h2 id="log" className="text-2xl lg:text-[28px] mb-2">Log</h2>
                <p className="text-[15px] text-muted-foreground mb-6">Newest first. Each entry is a day or a week of work.</p>
                <ol>
                  {log.map((e) => (
                    <li key={`${e.date}-${e.title}`} className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)] gap-x-6 gap-y-1 py-7 border-t border-border">
                      <time dateTime={e.date} className="text-[13px] text-muted-foreground tabular-nums sm:pt-1">
                        {formatDate(e.date)}
                      </time>
                      <div className="min-w-0">
                        <h3 className="text-[19px] lg:text-xl leading-snug">{e.title}</h3>
                        <div
                          className="text-[15px] leading-relaxed text-foreground mt-2 [&_p+p]:mt-3 [&_a]:text-link"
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
                    <dt className="text-[13px] text-muted-foreground">Status</dt>
                    <dd className="mt-0.5">
                      <StatusTag status={build.status} />
                    </dd>
                  </div>
                  {facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[13px] text-muted-foreground">{k}</dt>
                      <dd className="font-semibold text-white mt-0.5">{v}</dd>
                    </div>
                  ))}
                </dl>
                {build.url && (
                  <a
                    href={build.url}
                    target="_blank"
                    rel="noopener"
                    className="btn-secondary"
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

        <section className="container section">
          <div className="panel p-6 lg:p-8">
            <NewsletterSignup source="builds" compact />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BuildProject;
