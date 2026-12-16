import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/system";
const steps = () => [
  {
    n: "01",
    title: "Map the week",
    body: "Thirty minutes on your goals, your spend and the work your team repeats every week. We list the jobs and the hours, and if I'm not the right person, I say so on this call.",
  },
  {
    n: "02",
    title: "First helper in week one",
    body: "The first helper goes live in the first week, usually the morning ad check against real orders, so you see it work before anything else is built.",
  },
  {
    n: "03",
    title: "Build the team, with rules",
    body: "Each new helper gets written rules, a person who approves what matters, and a second check on anything a customer sees. You watch the reasoning as it happens.",
  },
  {
    n: "04",
    title: "Handover",
    body: "Rules, alerts and a working session so your team runs it. Follow-up check-ins are included; a retainer is optional, never assumed.",
  },
];

const Process = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="process" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader kicker="How an engagement works" title="Four steps, first helper in week one." />
      <ol className="stagger mt-14 grid md:grid-cols-2 gap-x-10">
        {steps().map((s) => (
          <li key={s.n} className="border-t border-border pt-7 pb-10">
            <span className="num">{s.n}</span>
            <h3 className="text-2xl mt-3.5 mb-2">{s.title}</h3>
            <p className="text-[15px] leading-relaxed text-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Process;
