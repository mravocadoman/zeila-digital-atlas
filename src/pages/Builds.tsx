import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate } from "@/lib/blog";
import { getBuilds, getStats } from "@/lib/builds";
import { lastUpdate } from "@/lib/builds-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Heatmap, StatusPill } from "@/components/builds/BuildParts";

const DESCRIPTION =
  "Everything I'm building, in the open: what each project is, what it can do today and what changed, in plain words.";

const Builds = () => {
  usePageMeta("Build log | Rihards Zeila", DESCRIPTION);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const builds = getBuilds();
  const latest = builds
    .flatMap((b) => b.log.slice(0, 3).map((e) => ({ ...e, slug: b.slug, project: b.title })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const updates = builds.reduce((n, b) => n + b.log.length, 0);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="px-6 lg:px-16 pt-28 pb-10 lg:pt-36 lg:pb-14">
          <div className="max-w-6xl mx-auto">
            <span className="eyebrow block mb-4">Building in public</span>
            <h1 className="heading-elegant text-4xl lg:text-6xl mb-6">Build log</h1>
            <p className="body-clean text-muted-foreground text-lg lg:text-xl max-w-2xl leading-relaxed">{DESCRIPTION}</p>
            <div className="flex flex-wrap gap-10 mt-10">
              {[
                [builds.length, "projects"],
                [builds.filter((b) => b.status === "live").length, "live now"],
                [updates, "updates logged"],
              ].map(([n, label]) => (
                <div key={label}>
                  <div className="numeral text-3xl lg:text-4xl">{n}</div>
                  <div className="body-clean text-sm text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 lg:px-16 pb-16">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {builds.map((b) => (
              <Link key={b.slug} to={`/builds/${b.slug}`} className="lift block rounded-lg border border-white/10 p-6 hover:border-white/25">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="eyebrow">{b.kind}</span>
                  <StatusPill status={b.status} />
                </div>
                <h2 className="heading-elegant text-2xl mb-2">{b.title}</h2>
                <p className="body-clean text-muted-foreground mb-4">{b.tagline}</p>
                <p className="body-clean text-xs text-muted-foreground">
                  {b.log.length} updates · last {formatDate(lastUpdate(b))}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="px-6 lg:px-16 pb-16">
          <div className="max-w-6xl mx-auto">
            <h2 className="heading-elegant text-2xl lg:text-3xl mb-6">Where the work went</h2>
            <Heatmap rows={builds.map((b) => ({ slug: b.slug, title: b.title, stats: getStats(b.slug) }))} />
          </div>
        </section>

        <section className="px-6 lg:px-16 pb-20 lg:pb-28">
          <div className="max-w-6xl mx-auto">
            <h2 className="heading-elegant text-2xl lg:text-3xl mb-8">Latest updates</h2>
            <ol className="space-y-8 border-l border-white/10 pl-6">
              {latest.map((e) => (
                <li key={`${e.slug}-${e.date}-${e.title}`}>
                  <p className="body-clean text-xs text-muted-foreground mb-1">
                    {formatDate(e.date)} ·{" "}
                    <Link to={`/builds/${e.slug}`} className="underline hover:text-foreground">
                      {e.project}
                    </Link>
                  </p>
                  <h3 className="heading-elegant text-lg">{e.title}</h3>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Builds;
