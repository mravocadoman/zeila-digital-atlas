import { Link } from "react-router-dom";
import { getBuilds } from "@/lib/builds";

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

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
    <section id="building" className="paper px-6 lg:px-16 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16 items-start">
        <div>
          <span className="eyebrow block mb-4">Building in public</span>
          <h2 className="heading-elegant text-3xl lg:text-4xl mb-4">I use the same helpers on my own projects</h2>
          <p className="body-clean text-muted-foreground text-lg leading-relaxed mb-6">
            {builds.length} projects, every change logged in plain words, so you can see the work before you hire me.
          </p>
          <Link to="/builds" className="body-clean font-semibold text-link">
            See the build log →
          </Link>
        </div>
        <ol className="border-b border-border">
          {latest.map((e) => (
            <li key={`${e.slug}-${e.date}`} className="border-t border-border">
              <Link to={`/builds/${e.slug}`} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 py-5 group">
                <time dateTime={e.date} className="body-clean text-sm font-semibold text-title tabular-nums pt-1">
                  {shortDate(e.date)}
                </time>
                <span>
                  <span className="block heading-elegant text-title text-lg lg:text-xl group-hover:underline underline-offset-4 decoration-1">{e.title}</span>
                  <span className="block body-clean text-sm text-muted-foreground mt-0.5">{e.project}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default BuildingNow;
