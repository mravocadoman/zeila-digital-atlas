import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate, renderBody } from "@/lib/blog";
import { getBuild, getStats } from "@/lib/builds";
import { lastUpdate } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { ActivityBars, StatusPill } from "@/components/builds/BuildParts";
import NotFound from "./NotFound";

const BuildProject = () => {
  const { slug = "" } = useParams();
  const build = getBuild(slug);
  const stats = getStats(slug);
  const log = useMemo(() => build?.log.map((e) => ({ ...e, html: renderBody(e.body) })) ?? [], [build]);

  usePageMeta(build ? `${build.title}: build log | Rihards Zeila` : "Page not found | Rihards Zeila", build?.tagline);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);
  if (!build) return <NotFound />;

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <header className="px-6 lg:px-16 pt-28 pb-10 lg:pt-36">
          <div className="max-w-5xl mx-auto">
            <Link to="/builds" className="body-clean text-sm text-muted-foreground hover:text-foreground">
              ← Build log
            </Link>
            <div className="flex items-center gap-3 mt-6 mb-4">
              <span className="eyebrow">{build.kind}</span>
              <StatusPill status={build.status} />
            </div>
            <h1 className="heading-elegant text-4xl lg:text-6xl mb-4">{build.title}</h1>
            <p className="body-clean text-muted-foreground text-lg lg:text-xl max-w-2xl">{build.tagline}</p>
            {build.url && (
              <a href={build.url} target="_blank" rel="noopener" className="inline-block mt-6 body-clean underline">
                {build.url.replace(/^https?:\/\//, "")} ↗
              </a>
            )}
          </div>
        </header>

        <section className="px-6 lg:px-16 pb-14">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.3fr_1fr] gap-10 items-start">
            {stats.shot ? (
              <img
                src={`/builds/${build.slug}/home.jpg`}
                alt={`${build.title} home page`}
                className="w-full rounded-lg border border-white/10"
                loading="lazy"
              />
            ) : (
              <div className="body-clean text-muted-foreground leading-relaxed">{build.about}</div>
            )}
            <div>
              <dl className="grid grid-cols-3 gap-4 mb-8">
                {[
                  ["Started", formatDate(build.started)],
                  ["Last update", formatDate(lastUpdate(build))],
                  ["Updates", String(build.log.length)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="body-clean text-xs text-muted-foreground">{k}</dt>
                    <dd className="body-clean text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
              <ActivityBars stats={stats} />
            </div>
          </div>
        </section>

        <div className="bg-white px-6 lg:px-16 py-12 lg:py-16">
          <div className="article-body prose prose-lg mx-auto max-w-[680px]">
            {stats.shot && <p>{build.about}</p>}
            {build.features.length > 0 && (
              <>
                <h2>What it does today</h2>
                <ul>
                  {build.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            )}
            <h2>Log</h2>
            {log.map((e) => (
              <section key={`${e.date}-${e.title}`}>
                <h3>
                  <span className="text-sm font-normal text-slate-500 block">{formatDate(e.date)}</span>
                  {e.title}
                </h3>
                <div dangerouslySetInnerHTML={{ __html: e.html }} />
              </section>
            ))}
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
