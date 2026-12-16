import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/system";

const Timeline = () => {
  const reveal = useReveal<HTMLElement>();
  const milestones = [{
    year: "2024",
    title: "Lecturer",
    company: "LIFT",
    period: "Nov 2024 - Jun 2026",
    description: "Led monthly workshops for Latvian SMEs on Meta ads and marketing automation. Built a unified lead generation system used across the full LIFT digital marketing cohort."
  }, {
    year: "2024",
    title: "Key Account Lead",
    company: "Aleph",
    period: "Sep 2022 - Jun 2024",
    description: "Managed $50K–$300K monthly budgets across Meta, TikTok, Reddit, and Pinterest. Identified growth blockers and optimized performance for top-tier clients."
  }, {
    year: "2023",
    title: "BBA Lecturer",
    company: "RISEBA",
    period: "Jan 2023 - Feb 2024",
    description: "Developed and recorded lectures on social media management, content strategy, and Meta advertising for undergraduate students."
  }, {
    year: "2021",
    title: "MBA Lecturer",
    company: "Riga Business School",
    period: "Sep 2021 - Jan 2026",
    description: "Created a hands-on digital marketing syllabus covering strategy, analytics, and performance KPIs. Mentored MBA students through live client projects."
  }, {
    year: "2020",
    title: "Founder",
    company: "Mārketinga Skola",
    period: "Jan 2020 - Present",
    description: "Founded a marketing school and agency that helps Latvian small businesses get a steady flow of leads from ads and automation."
  }, {
    year: "2019",
    title: "Digital Marketing Consultant",
    company: "International Trade Centre (ITC)",
    period: "Jan - Mar 2019",
    description: "Implemented digital marketing programs in Kenya, Palestine, Gambia, and Jordan. Trained 100+ students and delivered fintech solutions for international SMEs."
  }, {
    year: "2018",
    title: "Social Media Specialist",
    company: "Addtwo",
    period: "Feb 2018 - Oct 2020",
    description: "Streamlined client acquisition, built paid social strategies, and managed high-performing campaigns across Facebook and Instagram."
  }, {
    year: "2015",
    title: "Founder",
    company: "Steampunk Tribe",
    period: "Nov 2015 - Jun 2017",
    description: "Created a Shopify dropshipping store targeting the U.S. market. Designed and tested Facebook ad campaigns, optimized product pages, and successfully generated international sales."
  }];
  return (
    <section id="timeline" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="Career"
        title="Where I've worked"
        lead="Buying ads, teaching and running my own businesses, newest first."
      />
      {/* A vertical line with a cyan dot per job: the period in a left column from md, above the role on phones. */}
      <ol className="mt-14 relative">
        {milestones.map((m, i) => (
          <li key={`${m.company}-${m.period}`} className="md:grid md:grid-cols-[11rem_minmax(0,1fr)] pb-10 last:pb-0">
            <span className="hidden md:block text-[13px] text-muted-foreground tabular-nums pt-[3px] pr-8 text-right">{m.period}</span>
            <div className="relative pl-8 md:pl-10">
              {/* The line runs from this dot to the next one, so it stops at the last job. */}
              {i < milestones.length - 1 && (
                <span className="absolute left-[4px] top-[12px] -bottom-[52px] w-px bg-brand-edge" aria-hidden="true" />
              )}
              <span className="absolute left-0 top-[7px] h-[9px] w-[9px] rounded-full bg-brand-cyan ring-4 ring-background" aria-hidden="true" />
              <span className="md:hidden block text-[13px] text-muted-foreground tabular-nums mb-1">{m.period}</span>
              <h3 className="text-[19px] leading-snug">
                {m.title} <span className="text-muted-foreground font-normal">at</span> {m.company}
              </h3>
              <p className="text-[15px] leading-relaxed text-foreground mt-1.5 max-w-[68ch]">{m.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
export default Timeline;
