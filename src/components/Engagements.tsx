import { useReveal } from "@/hooks/use-reveal";
import { Check } from "lucide-react";
import { SectionHeader } from "@/components/system";


/**
 * The AI marketing team offer (Rihards, 2026-11-28, from the Founder OS foundations doc): a first automation, the team
 * build, then run-and-improve. Only the retainer publishes figures (lowered to European rates on 2026-11-28); the
 * first automation and the build are quoted by scope until Rihards confirms prices. Keep the pricing answer in FAQ.tsx
 * in step with any change here.
 */
const getEngagements = () => [
  {
    kind: "Advisory",
    title: "AI strategy session",
    forWho: "Founders and marketing leads deciding what to automate",
    body: "We go through a week of your marketing work and decide what AI should take over, what to cut, and what stays with a person.",
    price: "Per session",
    deliverables: [
      "Your week mapped, with the hours each job takes",
      "The first three jobs worth automating, in order",
      "What stays in human hands, and why",
    ],
    featured: false,
  },
  {
    kind: "Fixed scope",
    title: "First automation",
    forWho: "Teams that want to see it work before committing",
    body: "One job automated on your account in a week, usually the morning ad check: real orders against what the ad platform reports, losing campaigns flagged, five lines on why.",
    price: "Fixed fee · 1 week",
    deliverables: [
      "The automation live on your account",
      "Its rules written down in plain words",
      "A walk-through so your team can change them",
    ],
    featured: true,
  },
  {
    kind: "Project",
    title: "AI marketing team",
    forWho: "Teams spending their week on reporting, posting and follow-ups",
    body: "The main project. Four to six jobs automated and tested on your accounts: the ad checks, the posts, lead routing and follow-up drafts, with a second AI checking anything a customer sees. Then I hand it all to your team.",
    price: "Project fee · 4–6 weeks",
    deliverables: [
      "Four to six automations, built and live",
      "Written rules and alerts for each one",
      "A handover session, so your team runs it",
    ],
    featured: false,
  },
  {
    kind: "Ongoing",
    title: "Run and improve",
    forWho: "Teams that want someone watching the setup and adding to it",
    body: "Monthly, at two levels: a senior second opinion on what the AI reports, or me working in the setup every week, adding automations and tuning the rules.",
    price: "Monthly retainer, 3-month minimum",
    tiers: [
      { name: "Advisor", scope: "half a day a week", amount: "€1,200/mo" },
      { name: "Operator", scope: "one day a week", amount: "€2,400/mo" },
    ],
    deliverables: [
      "A weekly review of what the checks caught",
      "New automations as your team finds more repetitive work",
      "On call for the decisions that cost money",
    ],
    featured: false,
  },
  {
    kind: "Training",
    title: "Team training & workshops",
    forWho: "Companies, universities, and EU-funded programs",
    body: "Your team learns to build its own AI tools with Claude and n8n, from the same material I taught on the Riga Business School MBA. Anything from a one-day workshop to a course over several sessions.",
    price: "Per program",
    deliverables: [
      "Workshops where each person builds one working automation",
      "Meta ads intensives and multi-session courses",
      "Recordings and playbooks so it sticks",
    ],
    featured: false,
  },
];

type Engagement = ReturnType<typeof getEngagements>[number];

/**
 * Two columns of numbered rows under hairlines. The first automation is the highlighted row (a 2px cyan
 * top rule and a "Start here" tag): it is the smallest real step in, so it is where most people start.
 */
const EngagementRow = ({ e, index }: { e: Engagement; index: number }) => {
  const row = useReveal<HTMLElement>("card");

  return (
    <article
      ref={row.ref}
      className={`relative border-t border-border pt-7 pb-10 ${row.className}`}
    >
      {e.featured && <span className="absolute left-0 right-0 -top-px h-0.5 bg-brand-cyan" aria-hidden="true" />}
      <span className="num">
        {String(index + 1).padStart(2, "0")} · {e.kind}
      </span>
      <h3 className="text-2xl mt-3.5">
        {e.title}
        {e.featured && <span className="tag ml-3 -mt-1">Start here</span>}
      </h3>
      <p className="text-sm text-muted-foreground mt-1.5">{e.forWho}</p>
      <p className="text-[15px] leading-relaxed text-foreground mt-3">{e.body}</p>
      <ul className="mt-4 space-y-1">
        {e.deliverables.map((d) => (
          <li key={d} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
            <Check className="h-4 w-4 mt-[3px] flex-none text-brand-cyan" strokeWidth={2} aria-hidden="true" />
            {d}
          </li>
        ))}
      </ul>
      <p className="text-sm font-semibold text-white mt-4">{e.price}</p>
      {"tiers" in e && e.tiers && (
        <ul className="mt-2 space-y-1.5 max-w-sm">
          {e.tiers.map((tier) => (
            <li key={tier.name} className="flex justify-between items-baseline gap-3 text-sm">
              <span className="text-foreground">
                {tier.name} <span className="text-muted-foreground">· {tier.scope}</span>
              </span>
              <span className="font-semibold text-white tabular-nums whitespace-nowrap">{tier.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

const Engagements = () => {
  const reveal = useReveal<HTMLElement>();
  const engagements = getEngagements();

  return (
    <section id="engagements" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="What you get"
        title="Five ways to work together."
        lead="Most teams start with one automation in one week, so you see it work before deciding anything else. Every one ends with your team running it."
      />
      <div className="mt-14 grid md:grid-cols-2 gap-x-10">
        {engagements.map((e, i) => (
          <EngagementRow key={e.title} e={e} index={i} />
        ))}
        {/* Fills the sixth cell beside the fifth offer, so the grid has no hole. */}
        <div className="border-t border-border pt-7 pb-10">
          <span className="num">Not sure?</span>
          <h3 className="text-2xl mt-3.5 mb-2">Start with a conversation</h3>
          <p className="text-[15px] leading-relaxed text-foreground mb-6">
            Tell me where the week goes and I'll say which of these fits, or that none does.
          </p>
          <button
            onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
            className="btn-primary"
          >
            Book a 30-minute call
          </button>
        </div>
      </div>
    </section>
  );
};

export default Engagements;
