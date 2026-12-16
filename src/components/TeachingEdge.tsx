import { useReveal } from "@/hooks/use-reveal";
import { Link } from "react-router-dom";
import { Globe, GraduationCap, Users } from "lucide-react";
import { IconTile, SectionHeader } from "@/components/system";

/**
 * The teaching CV, compressed from a 2,357px résumé into credibility for the
 * consulting offer. The exhaustive list (25+ lectures, podcasts, panels) lives
 * on /about; this is the top five, chosen for what a buyer would recognise.
 */
const highlights = () => [
  {
    icon: GraduationCap,
    org: "Riga Business School",
    role: "MBA Lecturer, Digital Marketing",
    period: "2021–2026",
  },
  {
    icon: Users,
    org: "LIFT Program (EU-funded)",
    role: "Course leader: Meta Ads and automation for SMEs",
    period: "2024–2026",
  },
  {
    icon: GraduationCap,
    org: "University of Lusaka",
    role: "Guest Lecturer (Erasmus+)",
    period: "2024",
  },
  {
    icon: GraduationCap,
    org: "RISEBA University",
    role: "BBA Lecturer, Social Media & Meta Ads",
    period: "2023–2024",
  },
  {
    icon: Globe,
    org: "International Trade Centre",
    role: "Workshop facilitator in Kenya, Palestine, Gambia and Jordan",
    period: "2019",
  },
];

const TeachingEdge = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="teaching" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="Why me"
        title="I taught this at MBA level for five years."
        lead="Plenty of consultants can run your ads. Fewer can explain the reasoning well enough for your team to take over without them."
      />
      <div className="mt-14 grid lg:grid-cols-[1fr_1.4fr] gap-x-10 gap-y-8 items-start">
        <div>
          <p className="text-[15px] leading-relaxed text-foreground">
            I taught it to MBA students who ask hard questions, and to people from small businesses in an EU program
            who have to use it on Monday.
          </p>
          <Link to="/about" className="more mt-5">
            → Full teaching history, career, and credentials
          </Link>
        </div>
        <ul className="border-b border-border">
          {highlights().map((h) => (
            <li key={h.org} className="border-t border-border py-4 grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 sm:gap-x-6 gap-y-0.5 items-center">
              <IconTile icon={h.icon} />
              <div>
                <p className="font-semibold text-white">{h.org}</p>
                <p className="text-sm text-muted-foreground">{h.role}</p>
              </div>
              <span className="col-start-2 sm:col-start-auto text-[13px] text-muted-foreground whitespace-nowrap tabular-nums">{h.period}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TeachingEdge;
