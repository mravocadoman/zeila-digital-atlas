import { useReveal } from "@/hooks/use-reveal";
import { Link } from "react-router-dom";
import { SectionHeader } from "@/components/system";

/**
 * The teaching CV, compressed from a 2,357px résumé into credibility for the
 * consulting offer. The exhaustive list (25+ lectures, podcasts, panels) lives
 * on /about; this is the top five, chosen for what a buyer would recognise.
 */
const highlights = () => [
  {
    org: "Riga Business School",
    role: "MBA Lecturer, Digital Marketing",
    period: "2021–2026",
  },
  {
    org: "LIFT Program (EU-funded)",
    role: "Course leader: Meta Ads and automation for SMEs",
    period: "2024–2026",
  },
  {
    org: "International Trade Centre",
    role: "Workshop facilitator in Kenya, Palestine, Gambia and Jordan",
    period: "2019",
  },
  {
    org: "RISEBA University",
    role: "BBA Lecturer, Social Media & Meta Ads",
    period: "2023–2024",
  },
  {
    org: "University of Lusaka",
    role: "Guest Lecturer (Erasmus+)",
    period: "2024",
  },
];

const TeachingEdge = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="teaching" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="Why me"
        title="I've taught this at MBA level. That's the difference."
        lead="Most consultants can run your ads. Far fewer can explain the reasoning clearly enough that your team can take over. That's the only version of this that leaves you better off in a year."
      />
      <div className="mt-14 grid lg:grid-cols-[1fr_1.4fr] gap-x-10 gap-y-8 items-start">
        <div>
          <p className="text-[15px] leading-relaxed text-foreground">
            I built the curriculum for that handover from 2021 to 2026, in front of MBA students who ask hard questions
            and EU program participants who have to use it on Monday.
          </p>
          <Link to="/about" className="more mt-5">
            → Full teaching history, career, and credentials
          </Link>
        </div>
        <ul className="border-b border-border">
          {highlights().map((h) => (
            <li key={h.org} className="border-t border-border py-4 grid sm:grid-cols-[1fr_auto] gap-x-6 gap-y-0.5 items-baseline">
              <div>
                <p className="font-semibold text-white">{h.org}</p>
                <p className="text-sm text-muted-foreground">{h.role}</p>
              </div>
              <span className="text-[13px] text-muted-foreground whitespace-nowrap tabular-nums">{h.period}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TeachingEdge;
