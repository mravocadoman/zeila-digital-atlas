import { useReveal } from "@/hooks/use-reveal";
import { ShieldCheck, ShoppingCart, Users, type LucideIcon } from "lucide-react";
import { IconTile, SectionHeader } from "@/components/system";

const audiences = () => [
  {
    icon: ShoppingCart,
    title: "E-commerce brands spending on ads",
    body: "You spend real money on ads and someone checks the numbers by hand, often days late. A morning check against real orders catches the losing campaign the next day, with five lines on why.",
  },
  {
    icon: Users,
    title: "Small teams doing everything",
    body: "One to five marketers doing the reporting, the posting, the lead follow-ups and the ads. The repetitive half of that week can run on its own, with a person approving what matters.",
  },
  {
    icon: ShieldCheck,
    title: "Teams that tried AI and stopped trusting it",
    body: "You asked a chatbot for a campaign plan and couldn't tell whether the answer was right. AI that follows written rules, set up by someone who has bought ads for 12 years, gives answers you can check.",
  },
];

/* Three raised cards, an icon on each, each revealed as it reaches the fold. */
const AudienceCard = ({ icon, title, body }: { icon: LucideIcon; title: string; body: string }) => {
  const card = useReveal<HTMLLIElement>("card");
  return (
    <li ref={card.ref} className={`panel p-6 lg:p-7 ${card.className}`}>
      <IconTile icon={icon} className="mb-5" />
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
        title="Three kinds of team where this pays for itself."
        lead="If none of these sound like you, write anyway. I'll tell you straight if it isn't a fit."
      />
      <ul className="mt-14 grid md:grid-cols-3 gap-7">
        {audiences().map((a) => (
          <AudienceCard key={a.title} {...a} />
        ))}
      </ul>
    </section>
  );
};

export default WhoFor;
