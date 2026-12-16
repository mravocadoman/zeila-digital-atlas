import {
  Award,
  BookOpen,
  Compass,
  GraduationCap,
  Languages,
  Lightbulb,
  Megaphone,
  Users,
  Workflow,
  Wrench,
} from "lucide-react";
import { useReveal } from "@/hooks/use-reveal";
import { IconTile, SectionHeader, SubHead } from "@/components/system";
import WorldMap, { continentCount, countryCount, regions } from "./WorldMap";

const skills = [
  { icon: Megaphone, title: "Meta Advertising", description: "Meta ad setups for the whole funnel, from first view to sale, measured in ROAS and new clients." },
  { icon: Compass, title: "Digital Marketing Strategy", description: "Building scalable systems that combine paid, organic, and AI-driven growth." },
  { icon: Workflow, title: "Business Automations", description: "Streamlining operations and client workflows with Make, n8n, and GoHighLevel." },
  { icon: Lightbulb, title: "Creative Strategy", description: "Designing data-backed ad concepts, visuals, and copy that convert." },
  { icon: BookOpen, title: "Digital Course Creation", description: "Developing practical, high-ROI marketing courses for SMEs and professionals." },
  { icon: Users, title: "Leadership & Mentorship", description: "Guiding teams, interns, and MBA students to think strategically and execute precisely." },
];

const toolCategories = [
  { category: "Advertising & Analytics", tools: ["Meta", "Google Ads", "LinkedIn", "TikTok", "GA4", "CAPI", "Hotjar", "Looker Studio"] },
  { category: "Automation & CRM", tools: ["n8n", "Make", "Zapier", "GoHighLevel", "Google Sheets"] },
  { category: "AI & Creative", tools: ["Claude", "ChatGPT", "Manus", "Midjourney", "VEO3", "Photoshop", "Canva"] },
  { category: "Web & Design", tools: ["Shopify", "WordPress", "HTML/CSS/JS", "Figma", "Lovable"] },
  { category: "SEO", tools: ["Ahrefs", "Search Console"] },
  { category: "Email & Outreach", tools: ["MailerLite", "Apollo", "Instantly", "Woodpecker", "MillionVerifier"] },
];

/* `bars` is the level on the 5-step ILR scale the labels come from: 5 native or bilingual, 3 professional working,
   1 elementary. The bar only draws the label next to it. */
const languages = [
  { name: "Latvian", level: "Native", bars: 5 },
  { name: "Latgalian", level: "Native", bars: 5 },
  { name: "English", level: "Bilingual", bars: 5 },
  { name: "Russian", level: "Professional working", bars: 3 },
  { name: "Polish", level: "Professional working", bars: 3 },
  { name: "Spanish", level: "Elementary", bars: 1 },
];

const certifications = [
  "Meta Certified Media Buying Professional",
  "Meta Certified Media Planning Professional",
  "Pinterest Advertising Essentials Certification",
  "Amazon Advertising Foundations Certification",
  "Amazon Ads Retail Certification",
  "OpenAI Whisper, GPT3, Codex",
];

const courses = [
  "Advanced Coding Masterclass - HTML, CSS and JavaScript",
  "Ascend Viral - Instagram Domination",
  "Ben Malol's Social Marketing Masterclass",
  "Facebook Blueprint",
];

const education = [
  {
    degree: "AP in Multimedia Design",
    institution: "Copenhagen School of Business and Technology",
    meta: "Copenhagen · September 2017 - June 2019",
    details: [
      "Interaction development: front-end development (HTML, CSS & JavaScript)",
      "Design and visualization: User Interface Design (UI), digital design principles, prototyping, and design processes",
      "Communication: User Experience Design (UX) and user testing",
    ],
  },
  {
    degree: "International Study Semesters",
    institution: "Erasmus+",
    meta: "Istanbul, Valencia, Lisbon, Chiang Mai · 2014 - 2016",
  },
  {
    degree: "BA in Economics",
    institution: "University of Latvia",
    meta: "Riga · September 2012 - June 2016 · Grade: 8.2 / 10",
    details: [
      "Developed leadership skills by organizing activities for new members of the Student Council",
      "Gained the ability to orient in the global economic and business environment during three study exchange semesters abroad",
      "Activities: Activist of the student council; Member of Student Fraternity 'Selonija'",
    ],
  },
];

const Dot = () => <span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-brand-cyan" aria-hidden="true" />;

/**
 * The CV block, open rather than folded into an accordion, with a different shape per kind of fact: skills as an
 * icon grid, tools as chip rows, education on a dotted line, languages as level bars. The travel record is its
 * own section below, led by the map.
 */
const Credentials = () => {
  const reveal = useReveal<HTMLElement>();
  const travel = useReveal<HTMLElement>();

  return (
    <>
      <section id="credentials" ref={reveal.ref} className={`container section ${reveal.className}`}>
        <SectionHeader
          kicker="Background"
          title="Full Credentials & Background"
          lead="Skills, tools, education, languages and the places I have worked."
        />

        <ul className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-9">
          {skills.map((s) => (
            <li key={s.title} className="flex gap-4">
              <IconTile icon={s.icon} />
              <div>
                <h3 className="text-[17px] leading-snug">{s.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-foreground mt-1">{s.description}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-16 md:mt-20">
          <SubHead icon={Wrench} title="Tools & Platforms" />
          <dl className="mt-7 border-b border-border">
            {toolCategories.map((c) => (
              <div key={c.category} className="border-t border-border py-4 grid md:grid-cols-[13rem_minmax(0,1fr)] gap-x-7 gap-y-3 items-baseline">
                <dt className="text-sm font-semibold text-white">{c.category}</dt>
                <dd className="flex flex-wrap gap-2">
                  {c.tools.map((tool) => (
                    <span key={tool} className="rounded-full border border-brand-edge px-3 py-1 text-[13px] text-foreground">
                      {tool}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-16 md:mt-20 grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-14 gap-y-16">
          <div>
            <SubHead icon={GraduationCap} title="Education" />
            <ol className="mt-7 ml-[19px] border-l border-brand-edge">
              {education.map((e) => (
                <li key={e.degree} className="relative pl-8 pb-9 last:pb-0">
                  <span className="absolute -left-[5px] top-[7px] h-[9px] w-[9px] rounded-full bg-brand-cyan" aria-hidden="true" />
                  <h4 className="text-[17px] leading-snug">{e.degree}</h4>
                  <p className="text-[14.5px] text-foreground mt-0.5">{e.institution}</p>
                  <p className="text-[13px] text-muted-foreground mt-1">{e.meta}</p>
                  {e.details && (
                    <ul className="mt-3 space-y-1.5">
                      {e.details.map((d) => (
                        <li key={d} className="flex gap-3 text-[14px] leading-relaxed text-foreground">
                          <Dot />
                          {d}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
            <div className="panel p-5 mt-10 flex gap-4">
              <IconTile icon={Award} />
              <div>
                <h4 className="text-base">Honor</h4>
                <p className="text-[14px] leading-relaxed text-foreground mt-1">
                  Kristaps Morbergs' Scholarship of Excellence: annually awarded to 15 selected University of Latvia
                  students for outstanding academic and extracurricular achievements.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-14">
            <div>
              <SubHead icon={Languages} title="Languages" />
              <ul className="mt-7 space-y-4">
                {languages.map((l) => (
                  <li key={l.name}>
                    <div className="flex justify-between items-baseline gap-4 text-[15px]">
                      <span className="font-semibold text-white">{l.name}</span>
                      <span className="text-[13px] text-muted-foreground">{l.level}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-5 gap-1" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span key={i} className={`h-1 rounded-full ${i < l.bars ? "bg-brand-cyan" : "bg-brand-edge"}`} />
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <SubHead icon={Award} title="Certifications" />
              <ul className="mt-6 space-y-2">
                {certifications.map((c) => (
                  <li key={c} className="flex gap-3 text-[14.5px] leading-relaxed text-foreground">
                    <Dot />
                    {c}
                  </li>
                ))}
              </ul>
              <h4 className="text-sm font-semibold text-white mt-7 mb-2">Advanced courses</h4>
              <ul className="space-y-2">
                {courses.map((c) => (
                  <li key={c} className="flex gap-3 text-[14.5px] leading-relaxed text-foreground">
                    <Dot />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="travel" ref={travel.ref} className={`container section ${travel.className}`}>
        <SectionHeader
          kicker="Global perspective"
          title={`${countryCount}+ countries on ${continentCount} continents`}
          lead="Every culture teaches something new about connection, communication, and creativity. These experiences directly influence how I solve marketing challenges."
        />
        <div className="panel p-4 lg:p-8 mt-14">
          <WorldMap />
        </div>
        <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {regions.map((r) => (
            <li key={r.name} className={r.name === "Europe" ? "lg:row-span-2" : ""}>
              <div className="flex items-baseline gap-3">
                <span className="font-extrabold text-white text-[32px] leading-none tracking-[-0.03em] tabular-nums">
                  {r.countries.length}
                </span>
                <h3 className="text-[17px]">{r.name}</h3>
              </div>
              <p className="text-[14.5px] leading-relaxed text-foreground mt-3">
                {r.countries.map((c) => c.name).join(", ")}
              </p>
              <p className="text-[13px] leading-relaxed text-muted-foreground mt-2">{r.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Credentials;
