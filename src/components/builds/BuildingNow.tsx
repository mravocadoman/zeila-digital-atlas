import { Link } from "react-router-dom";
import { getBuilds } from "@/lib/builds";
import { SELF } from "@/lib/builds-core";
import { SectionHeader } from "@/components/system";
import { BuildCard, excerpt } from "@/components/builds/BuildParts";

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * Homepage proof band: the three newest build-log updates, one per project, as image cards.
 * Lazy-loaded from Index, so the build logs never weigh on the main chunk. No reveal: it renders visible.
 */
const BuildingNow = () => {
  const builds = getBuilds();
  const latest = builds
    .flatMap((b) => b.log.slice(0, 1).map((e) => ({ ...e, slug: b.slug, project: b.title })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .sort((a, b) => Number(a.slug === SELF) - Number(b.slug === SELF)); // this site's own update goes last
  if (!latest.length) return null;

  return (
    <section id="building" className="container section">
      <SectionHeader
        kicker="Proof, in public"
        title="I run this on my own businesses first."
        lead={`40+ automations run my two businesses today. Every change across ${builds.length} projects is written down in plain words, so you can see the work before you hire me.`}
      />
      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
        {latest.map((e) => (
          <BuildCard
            key={`${e.slug}-${e.date}`}
            slug={e.slug}
            name={e.project}
            title={e.title}
            text={excerpt(e.body)}
            more="Read the update"
            meta={`${e.project} · ${shortDate(e.date)}`}
          />
        ))}
      </div>
      <Link to="/builds" className="more mt-10">
        → See the whole build log
      </Link>
    </section>
  );
};

export default BuildingNow;
