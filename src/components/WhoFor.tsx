import { useReveal } from "@/hooks/use-reveal";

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

/**
 * Each column animates as it personally reaches the fold, not all at once. No boxes and no
 * icons: three columns under a navy rule, the heading doing the work. (The stock line-art
 * icons were removed 2026-12-16 as decoration; Engagements right below is rows, so this
 * stays columns.)
 */
const AudienceCard = ({ title, body }: { title: string; body: string }) => {
  const card = useReveal<HTMLLIElement>("card");

  return (
    <li ref={card.ref} className={`border-t-2 border-title pt-5 ${card.className}`}>
      <h3 className="heading-elegant text-2xl mb-3">{title}</h3>
      <p className="body-clean text-foreground text-base lg:text-lg leading-relaxed">{body}</p>
    </li>
  );
};

const WhoFor = () => {
  const reveal = useReveal<HTMLElement>();

  return (
    <section
      id="who-for"
      ref={reveal.ref}
      className={`paper py-16 lg:py-28 px-6 lg:px-16 ${reveal.className}`}
    >
      <div className="max-w-6xl mx-auto">
        <span className="eyebrow block mb-4">{"Who this is for"}</span>
        <h2 className="heading-elegant text-3xl lg:text-5xl mb-4 max-w-3xl">
          {"Three teams these helpers pay for themselves in."}
        </h2>
        <p className="body-clean text-muted-foreground text-lg lg:text-xl max-w-2xl mb-8 lg:mb-12">
          {"If none of these sound like you, say so in the form anyway. I'll tell you straight if it isn't a fit."}
        </p>

        <ul className="grid md:grid-cols-3 gap-10 lg:gap-12">
          {audiences().map((a) => (
            <AudienceCard key={a.title} {...a} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WhoFor;
