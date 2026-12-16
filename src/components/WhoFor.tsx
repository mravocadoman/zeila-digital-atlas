import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/system";

const audiences = () => [
  {
    title: "E-commerce brands spending on ads",
    body: "You spend real money on ads and someone checks the numbers by hand, often days late. A morning check against real orders catches the losing campaign the next day, with five lines on why.",
  },
  {
    title: "Small teams doing everything",
    body: "One to five marketers doing the reporting, the posting, the lead follow-ups and the ads. The repetitive half of that week can run on its own, with a person approving what matters.",
  },
  {
    title: "Teams that tried AI and stopped trusting it",
    body: "You asked a chatbot for a campaign plan and couldn't tell whether the answer was right. Helpers built on written rules, by someone who has bought ads for 12 years, give answers you can check.",
  },
];

/* Three columns under a hairline, each revealed as it reaches the fold. */
const AudienceCard = ({ title, body }: { title: string; body: string }) => {
  const card = useReveal<HTMLLIElement>("card");
  return (
    <li ref={card.ref} className={`border-t border-border pt-7 ${card.className}`}>
      <h3 className="text-[19px] leading-snug mb-2">{title}</h3>
      <p className="text-[15px] leading-relaxed text-foreground">{body}</p>
    </li>
  );
};

const WhoFor = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="who-for" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="Who this is for"
        title="Three teams these helpers pay for themselves in."
        lead="If none of these sound like you, say so in the form anyway. I'll tell you straight if it isn't a fit."
      />
      <ul className="mt-14 grid md:grid-cols-3 gap-x-7 gap-y-10">
        {audiences().map((a) => (
          <AudienceCard key={a.title} {...a} />
        ))}
      </ul>
    </section>
  );
};

export default WhoFor;
