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
    title: "First automation in week one",
    body: "One job goes live in the first week, usually the morning ad check against real orders, so you see it work before anything else is built.",
  },
  {
    n: "03",
    title: "Build the rest, with rules",
    body: "Each new automation gets written rules, a person who approves what matters, and a second check on anything a customer sees. You can read its reasoning as it works.",
  },
  {
    n: "04",
    title: "Handover",
    body: "You get the rules, the alerts and a working session, so your team can run it. Follow-up check-ins are included. A retainer is optional, never assumed.",
  },
];

const Process = () => {
  const reveal = useReveal<HTMLElement>();
  const list = steps();
  return (
    <section id="process" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader kicker="How an engagement works" title="Four steps, the first automation live in week one." />
      {/* A stepper: numbered rings joined by a line, across on desktop, down the left on phones and tablets. */}
      <ol className="stagger mt-14 grid lg:grid-cols-4 gap-x-8 gap-y-10">
        {list.map((s, i) => (
          <li key={s.n} className="relative flex gap-5 lg:block">
            {i < list.length - 1 && (
              <span
                className="absolute bg-brand-edge left-[19.5px] top-[52px] -bottom-[28px] w-px lg:left-[52px] lg:-right-[20px] lg:top-[19.5px] lg:bottom-auto lg:w-auto lg:h-px"
                aria-hidden="true"
              />
            )}
            <span className="icon-tile text-[13px] font-semibold tabular-nums">{s.n}</span>
            <div className="lg:mt-6 pt-2 lg:pt-0">
              <h3 className="text-xl leading-snug mb-2">{s.title}</h3>
              <p className="text-[15px] leading-relaxed text-foreground">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Process;
