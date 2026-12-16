import { useReveal } from "@/hooks/use-reveal";
import { MessageCircle } from "lucide-react";
import { IconTile, SectionHeader } from "@/components/system";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * The pricing answer states the run-and-improve retainer published in Engagements.tsx. The first automation, the team
 * build and training are priced by scope; keep both files in step.
 */
const faqs = () => [
  {
    q: "How does pricing work?",
    a: "The first automation is a fixed fee, agreed after a short call. The AI marketing team build is quoted as one fixed project price once your week is mapped, so the number doesn't move mid-build. Run and improve has two published levels: €1,200 or €2,400 a month, for half a day or one day a week, with a three-month minimum. Training is priced per program. You get every price in writing before any work starts. I don't bill by the hour.",
  },
  {
    q: "Will an AI be making changes in our ad account?",
    a: "Only inside rules you have read and agreed to, and the first automations change nothing at all: they check the numbers and report. Anything that moves budget, pauses ads or reaches a customer has a written rule, a person who approves it, or both. Your people keep access and can switch any of it off.",
  },
  {
    q: "Which tools does it run on?",
    a: "Mostly Claude and n8n, connected to the tools you already use: Meta and Google ads, your shop or CRM, Notion or Sheets, email and Telegram or Slack. Where your data stays and who can see it is agreed before anything is built.",
  },
  {
    q: "Remote, in person, or both?",
    a: "Both. I'm based in Riga and work on-site across the Baltics; everything else is remote, and I've delivered programs in Europe, Africa, and Southeast Asia. Winters are usually remote.",
  },
  {
    q: "Which languages do you work in?",
    a: "English and Latvian, both natively. I also speak Latgalian, and can work in Russian and Polish.",
  },
  {
    q: "How fast can you start?",
    a: "The first automation usually within two weeks. A full build depends on how many projects I already have, and I'll tell you on the first call. I reply to applications within one working day.",
  },
];

const FAQ = () => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id="faq" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader kicker="Questions" title="What people ask before they apply." />
      <div className="mt-14 grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-x-14 gap-y-10 items-start">
        <aside className="hidden lg:block panel p-6 sticky top-28">
          <IconTile icon={MessageCircle} />
          <p className="font-semibold text-white mt-4">Not answered here?</p>
          <a href="#contact" className="more mt-2">
            → Ask in the contact form
          </a>
        </aside>
        <Accordion type="single" collapsible defaultValue="q0" className="border-b border-border">
          {faqs().map((f, i) => (
            <AccordionItem key={i} value={`q${i}`} className="border-t border-b-0 border-border">
              <AccordionTrigger className="justify-between gap-6 text-left text-lg font-bold text-white tracking-[-0.015em] py-5 hover:no-underline hover:text-brand-cyan">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-[15px] leading-relaxed text-foreground pb-6 max-w-[68ch]">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
