import { Link } from "react-router-dom";
import { formatDate } from "@/lib/blog";
import { getBuilds } from "@/lib/builds";

/**
 * Homepage proof band: the three newest build-log updates. Lazy-loaded from Index, so the
 * build logs never weigh on the homepage's main chunk. No reveal animation: it renders visible.
 */
const BuildingNow = () => {
  const builds = getBuilds();
  const latest = builds
    .flatMap((b) => b.log.slice(0, 1).map((e) => ({ ...e, slug: b.slug, project: b.title })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  if (!latest.length) return null;

  return (
    <section id="building" className="px-6 lg:px-16 py-16 lg:py-20 border-t border-white/10">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16 items-start">
        <div>
          <span className="eyebrow block mb-4">Building in public</span>
          <h2 className="heading-elegant text-3xl lg:text-4xl mb-4">I use the same helpers on my own projects</h2>
          <p className="body-clean text-muted-foreground leading-relaxed mb-6">
            {builds.length} projects, every change logged in plain words, so you can see the work before you hire me.
          </p>
          <Link to="/builds" className="body-clean underline hover:text-foreground">
            See the build log →
          </Link>
        </div>
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {latest.map((e) => (
            <li key={`${e.slug}-${e.date}`}>
              <Link to={`/builds/${e.slug}`} className="block py-5 group">
                <p className="body-clean text-xs text-muted-foreground mb-1">
                  {formatDate(e.date)} · {e.project}
                </p>
                <p className="heading-elegant text-lg group-hover:underline">{e.title}</p>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default BuildingNow;
