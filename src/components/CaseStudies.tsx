import { useReveal } from "@/hooks/use-reveal";
import { T, useLang } from "@/i18n/lang";
import { Rail, SectionHeader } from "@/components/system";

const getCaseStudies = (t: T) => [
  {
    // Live from Shopify on 2027-01-02, for July to December 2026; refresh the figures from ShopifyQL, never from memory.
    company: "My sci-fi crew portrait store",
    engagement: "Own business",
    description:
      "A print-on-demand store I started in July 2026 and run with my own automations: the ads, the morning checks against real orders, the customer emails.",
    approach: "Meta ads to the US, Canada, Australia and the UK.",
    metrics: [
      { label: "Sales, first 6 months", value: "$181K" },
      { label: "Orders", value: "3,197" },
      { label: "Average Order", value: "$52" },
    ],
  },
  {
    company: "The Brew Company",
    engagement: t("Fractional growth lead", "Izaugsmes vadītājs uz nepilnu slodzi"),
    description: t(
      "Specialty coffee brand moving from retail to digital across Meta, TikTok, Google and YouTube. A Q4 pilot that became a long-term partnership.",
      "Specializētās kafijas zīmols, kas no veikalu plauktiem pārgāja uz pārdošanu internetā: Meta, TikTok, Google un YouTube. Sākām ar Q4 pilotprojektu, kas pārauga ilgtermiņa sadarbībā.",
    ),
    approach: t("Held 4–7 ROAS through the iOS 14 measurement shift.", "iOS 14 izmaiņu laikā noturēju ROAS 4–7."),
    metrics: [
      { label: t("Monthly Budget", "Mēneša budžets"), value: "€75K+" },
      { label: t("Peak ROAS", "Augstākais ROAS"), value: "13.36" },
      { label: t("Revenue Generated", "Ieņēmumi"), value: "€1M+" },
    ],
  },
  {
    company: "Cetras Zoles",
    engagement: t("Build & handover", "Sistēmas izveide un nodošana"),
    description: t(
      "Latvian outlet store selling branded fashion at a discount. The goal: as many buyers as possible from a small budget.",
      "Latvijas outlet veikals ar zīmolu apģērbiem par zemākām cenām. Pēc iespējas vairāk pircēju ar pēc iespējas mazāku budžetu.",
    ),
    approach: t("Creative testing plus Advantage+ campaigns on Meta.", "Reklāmu testēšana un Advantage+ kampaņas Meta platformā."),
    metrics: [
      { label: "ROAS", value: "36.34" },
      { label: t("Initial Spend", "Sākuma budžets"), value: "€1K" },
      { label: t("Revenue", "Ieņēmumi"), value: "€36K+" },
    ],
  },
  {
    company: "Instant Change",
    engagement: t("Build & handover", "Sistēmas izveide un nodošana"),
    description: t(
      "A three-step Meta ads funnel for a German transformation coach, selling in Germany, Austria and Switzerland.",
      "Trīs posmu Meta reklāmu piltuve vācu koučam, kas strādā Vācijā, Austrijā un Šveicē.",
    ),
    approach: t(
      "Video awareness → webinar remarketing → lookalike conversions.",
      "Video atpazīstamībai → atkārtota uzrunāšana vebināra skatītājiem → līdzīgās auditorijas pirkumiem.",
    ),
    metrics: [{ label: "ROAS", value: "12.55" }],
  },
  {
    company: "Excel Know How",
    engagement: t("Build & handover", "Sistēmas izveide un nodošana"),
    description: t(
      "Excel and Power BI courses that got a steady flow of leads from free webinars.",
      "Excel un Power BI apmācības, kas ar bezmaksas vebināriem kļuva par stabilu klientu piesaistes avotu.",
    ),
    approach: t(
      "€1,175 of spend; 2% of leads converted to €250 courses.",
      "Iztērēti €1 175; 2% pieteikušos nopirka kursu par €250.",
    ),
    metrics: [
      { label: t("Leads Generated", "Pieteikumi"), value: "2,000+" },
      { label: t("Cost Per Lead", "Cena par pieteikumu"), value: "€0.59" },
      { label: "ROAS", value: "8.5" },
      { label: t("Revenue", "Ieņēmumi"), value: "€10K" },
    ],
  },
  {
    company: t("LIFT Digitalisation Program", "LIFT digitalizācijas programma"),
    engagement: t("Team training & workshops", "Apmācības un darbnīcas komandām"),
    description: t(
      'In the EU-funded LIFT program I built five digital marketing courses and their landing pages, and helped marketingaskola.lv reach #3 on Google for "digitālā mārketinga kursi".',
      "ES finansētajā LIFT programmā izveidoju piecus digitālā mārketinga kursus un to lapas, kā arī palīdzēju marketingaskola.lv nokļūt 3. vietā Google meklējumā “digitālā mārketinga kursi”.",
    ),
    approach: t(
      "Meta ads, email outreach and automation drove the pipeline.",
      "Dalībniekus piesaistīja Meta reklāmas, e-pasta kampaņas un automatizācija.",
    ),
    metrics: [
      { label: t("Google Ranking", "Vieta Google"), value: "#3" },
      { label: t("Leads Generated", "Pieteikumi"), value: "300+" },
      { label: t("Participants", "Dalībnieki"), value: "75-105" },
      { label: t("B2B Reply Rate", "B2B atbilžu īpatsvars"), value: "5%" },
    ],
  },
];

type Study = ReturnType<typeof getCaseStudies>[number];

const StudyCard = ({ study }: { study: Study }) => {
  const [lead, ...rest] = study.metrics;

  return (
    <article className="panel p-6 flex flex-col h-full">
      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{study.engagement}</span>
      <h3 className="text-[19px] mt-2 mb-5">{study.company}</h3>
      <div className="mb-5">
        <div className="font-extrabold text-white text-[40px] leading-none tracking-[-0.03em] tabular-nums">{lead.value}</div>
        <div className="text-[13px] text-muted-foreground mt-2">{lead.label}</div>
      </div>
      <p className="text-[14.5px] leading-relaxed text-foreground mb-5">{study.description}</p>
      {rest.length > 0 && (
        <dl className="flex flex-wrap gap-x-6 gap-y-3 mt-auto pt-4 border-t border-border">
          {rest.map((m) => (
            <div key={m.label} className="flex flex-col-reverse">
              <dt className="text-xs text-muted-foreground mt-1">{m.label}</dt>
              <dd className="text-white font-semibold tabular-nums leading-none">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
};

/* Case studies ride the shared Rail (system.tsx): three at desktop, a count, prev/next. */
const CaseStudies = () => {
  const reveal = useReveal<HTMLElement>();
  const { t } = useLang();

  return (
    <section id="case-studies" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker={t("Proof", "Klientu piemēri")}
        title="What 12 years of buying ads looks like."
        lead="Before the AI, there were the ads. These are the kinds of numbers the automations are built to protect."
      />
      <Rail label="Case studies" noun="case study" className="mt-14">
        {getCaseStudies(t).map((s) => (
          <StudyCard key={s.company} study={s} />
        ))}
      </Rail>
    </section>
  );
};

export default CaseStudies;
