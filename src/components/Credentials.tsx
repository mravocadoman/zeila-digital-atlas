import { useReveal } from "@/hooks/use-reveal";
import { SectionHeader } from "@/components/system";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import WorldMap from "./WorldMap";
import { useLang } from "@/i18n/lang";

const Credentials = () => {
  const reveal = useReveal<HTMLElement>();
  const { t } = useLang();

  const skills = [
    { title: t("Meta Advertising", "Meta reklāmas"), description: t("Meta ad setups for the whole funnel, from first view to sale, measured in ROAS and new clients.", "Meta reklāmu sistēmas visai pārdošanas piltuvei, ar izmērāmu ROAS un jauniem klientiem.") },
    { title: t("Digital Marketing Strategy", "Digitālā mārketinga stratēģija"), description: t("Building scalable systems that combine paid, organic, and AI-driven growth.", "Sistēmas, kas aug līdzi uzņēmumam un apvieno maksāto reklāmu, organisko saturu un MI.") },
    { title: t("Business Automations", "Biznesa automatizācija"), description: t("Streamlining operations and client workflows with Make, n8n, and GoHighLevel.", "Procesu un klientu saziņas automatizācija ar Make, n8n un GoHighLevel.") },
    { title: t("Creative Strategy", "Kreatīvā stratēģija"), description: t("Designing data-backed ad concepts, visuals, and copy that convert.", "Datos balstītas reklāmu idejas, vizuāļi un teksti, kas pārdod.") },
    { title: t("Digital Course Creation", "Digitālo kursu veidošana"), description: t("Developing practical, high-ROI marketing courses for SMEs and professionals.", "Praktiski mārketinga kursi uzņēmējiem un speciālistiem, kas ātri atmaksājas.") },
    { title: t("Leadership & Mentorship", "Vadība un mentorēšana"), description: t("Guiding teams, interns, and MBA students to think strategically and execute precisely.", "Palīdzu komandām, praktikantiem un MBA studentiem domāt stratēģiski un precīzi īstenot iecerēto.") }
  ];

  const toolCategories = [
    {
      category: t("Advertising & Analytics", "Reklāma un analītika"),
      tools: "Meta, Google Ads, LinkedIn, TikTok, GA4, CAPI, Hotjar, Looker Studio",
    },
    {
      category: t("Automation & CRM", "Automatizācija un CRM"),
      tools: "n8n, Make, Zapier, GoHighLevel, Google Sheets",
    },
    {
      category: t("AI & Creative", "MI un radošie rīki"),
      tools: "Claude, ChatGPT, Manus, Midjourney, VEO3, Photoshop, Canva",
    },
    {
      category: t("Web & Design", "Web un dizains"),
      tools: "Shopify, WordPress, HTML/CSS/JS, Figma, Lovable",
    },
    {
      category: "SEO",
      tools: "Ahrefs, Search Console",
    },
    {
      category: t("Email & Outreach", "E-pasts un tiešā uzrunāšana"),
      tools: "MailerLite, Apollo, Instantly, Woodpecker, MillionVerifier",
    }
  ];

  const languages = [
    { name: t("Latvian", "Latviešu"), level: t("Native", "Dzimtā") },
    { name: t("Latgalian", "Latgaliešu"), level: t("Native", "Dzimtā") },
    { name: t("English", "Angļu"), level: t("Bilingual", "Brīvi") },
    { name: t("Russian", "Krievu"), level: t("Professional working", "Darba līmenī") },
    { name: t("Polish", "Poļu"), level: t("Professional working", "Darba līmenī") },
    { name: t("Spanish", "Spāņu"), level: t("Elementary", "Pamatlīmenis") }
  ];

  const certifications = [
    "Meta Certified Media Buying Professional",
    "Meta Certified Media Planning Professional",
    "Pinterest Advertising Essentials Certification",
    "Amazon Advertising Foundations Certification",
    "Amazon Ads Retail Certification",
    "OpenAI Whisper, GPT3, Codex"
  ];

  const courses = [
    "Advanced Coding Masterclass - HTML, CSS and JavaScript",
    "Ascend Viral - Instagram Domination",
    "Ben Malol's Social Marketing Masterclass",
    "Facebook Blueprint"
  ];

  const education = [
    {
      degree: t("AP in Multimedia Design", "AP grāds multimediju dizainā"),
      institution: t("Copenhagen School of Business and Technology", "Kopenhāgenas Biznesa un tehnoloģiju skola"),
      location: t("Copenhagen", "Kopenhāgena"),
      period: t("September 2017 - June 2019", "2017. sept. – 2019. jūn."),
      details: [
        t("Interaction development: front-end development (HTML, CSS & JavaScript)", "Interakciju izstrāde: front-end (HTML, CSS un JavaScript)"),
        t("Design and visualization: User Interface Design (UI), digital design principles, prototyping, and design processes", "Dizains un vizualizācija: lietotāja saskarnes dizains (UI), digitālā dizaina principi, prototipēšana un dizaina procesi"),
        t("Communication: User Experience Design (UX) and user testing", "Komunikācija: lietotāja pieredzes dizains (UX) un lietotāju testēšana")
      ]
    },
    {
      degree: t("BA in Economics", "Bakalaura grāds ekonomikā"),
      institution: t("University of Latvia", "Latvijas Universitāte"),
      location: t("Riga", "Rīga"),
      period: t("September 2012 - June 2016", "2012. sept. – 2016. jūn."),
      grade: t("Grade: 8.2 / 10", "Vidējā atzīme: 8,2 / 10"),
      details: [
        t("Developed leadership skills by organizing activities for new members of the Student Council", "Attīstīju līderības prasmes, organizējot pasākumus jaunajiem Studentu padomes biedriem"),
        t("Gained the ability to orient in the global economic and business environment during three study exchange semesters abroad", "Trīs apmaiņas semestros ārzemēs iemācījos orientēties globālajā ekonomikā un biznesa vidē"),
        t("Activities: Activist of the student council; Member of Student Fraternity 'Selonija'", "Aktivitātes: Studentu padomes aktīvists; studentu korporācijas “Selonija” biedrs")
      ]
    },
    {
      degree: t("International Study Semesters", "Starptautiskie studiju semestri"),
      institution: "Erasmus+",
      location: t("Istanbul, Valencia, Lisbon, Chiang Mai", "Stambula, Valensija, Lisabona, Čiangmai"),
      period: "2014 - 2016"
    }
  ];

  const trigger = "justify-between gap-6 text-left text-xl font-bold text-white tracking-[-0.015em] py-6 hover:no-underline hover:text-brand-cyan";
  const cell = "border-t border-border pt-4 pb-5";
  const regions = [
    { id: "europe", name: t("Europe", "Eiropa"), countries: t("Latvia, Lithuania, Estonia, Poland, Finland, Sweden, Norway, Croatia, Romania, Italy, Germany, Denmark, Spain, Portugal, Austria, Czechia, Hungary, Greece, Turkey, Georgia", "Latvija, Lietuva, Igaunija, Polija, Somija, Zviedrija, Norvēģija, Horvātija, Rumānija, Itālija, Vācija, Dānija, Spānija, Portugāle, Austrija, Čehija, Ungārija, Grieķija, Turcija, Gruzija"), description: t("Deep understanding of European business culture and digital marketing landscapes", "Labi pārzinu Eiropas biznesa kultūru un digitālā mārketinga vidi") },
    { id: "southeast asia", name: t("Southeast Asia", "Dienvidaustrumāzija"), countries: t("Thailand, Malaysia, Indonesia, Singapore, Vietnam", "Taizeme, Malaizija, Indonēzija, Singapūra, Vjetnama"), description: t("Experience with emerging markets and diverse consumer behaviors", "Pieredze jaunajos tirgos ar ļoti atšķirīgiem pircēju paradumiem") },
    { id: "middle east", name: t("Middle East", "Tuvie Austrumi"), countries: t("Jordan, Israel", "Jordānija, Izraēla"), description: t("Cross-cultural marketing experience in complex markets", "Mārketings dažādās kultūrās un sarežģītos tirgos") },
    { id: "africa", name: t("Africa", "Āfrika"), countries: t("Zambia, Botswana", "Zambija, Botsvāna"), description: t("Implemented fin-tech and digital marketing solutions in developing economies", "Finanšu tehnoloģiju un digitālā mārketinga risinājumi jaunattīstības valstīs") },
    { id: "americas", name: t("Americas", "Amerika"), countries: t("United States, Colombia, Mexico", "ASV, Kolumbija, Meksika"), description: t("Experience across diverse American markets from North to South", "Pieredze dažādos Amerikas tirgos, no ziemeļiem līdz dienvidiem") },
  ];

  return (
    <section id="credentials" ref={reveal.ref} className={`container section ${reveal.className}`}>
      <SectionHeader
        kicker="Background"
        title={t("Full Credentials & Background", "Izglītība, prasmes un pieredze")}
        lead={t(
          "Skills, tools, education, languages and the places I have worked.",
          "Visiem, kas grib uzzināt vairāk par manu kvalifikāciju, rīkiem un pieredzi.",
        )}
      />

      <Accordion type="multiple" className="mt-14 border-b border-border">
        <AccordionItem value="skills" className="border-t border-b-0 border-border">
          <AccordionTrigger className={trigger}>{t("Core Skills", "Galvenās prasmes")}</AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
              {skills.map((skill) => (
                <div key={skill.title} className={cell}>
                  <p className="font-bold text-white">{skill.title}</p>
                  <p className="text-[14.5px] leading-relaxed text-foreground mt-1">{skill.description}</p>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="tools" className="border-t border-b-0 border-border">
          <AccordionTrigger className={trigger}>{t("Tools & Platforms", "Rīki un platformas")}</AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
              {toolCategories.map((c) => (
                <div key={c.category} className={cell}>
                  <p className="font-bold text-white">{c.category}</p>
                  <p className="text-[14.5px] leading-relaxed text-foreground mt-1">{c.tools}</p>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="education" className="border-t border-b-0 border-border">
          <AccordionTrigger className={trigger}>{t("Education & Certifications", "Izglītība un sertifikāti")}</AccordionTrigger>
          <AccordionContent className="pb-6 space-y-8">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
              {education.map((edu) => (
                <div key={edu.degree} className={cell}>
                  <p className="font-bold text-white">{edu.degree}</p>
                  <p className="text-[14.5px] text-foreground mt-1">{edu.institution}</p>
                  <p className="text-[13px] text-muted-foreground mt-1">
                    {edu.location} · {edu.period}
                    {edu.grade && <> · {edu.grade}</>}
                  </p>
                  {edu.details && (
                    <ul className="space-y-1 mt-3">
                      {edu.details.map((detail) => (
                        <li key={detail} className="text-[14.5px] leading-relaxed text-foreground">{detail}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-x-7">
              <div>
                <h4 className="text-base mb-3">{t("Certifications", "Sertifikāti")}</h4>
                <ul>
                  {certifications.map((c) => (
                    <li key={c} className="border-t border-border py-2.5 text-[14.5px] text-foreground">{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-base mb-3 mt-6 sm:mt-0">{t("Advanced Courses", "Papildu kursi")}</h4>
                <ul>
                  {courses.map((c) => (
                    <li key={c} className="border-t border-border py-2.5 text-[14.5px] text-foreground">{c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <h4 className="text-base mb-3">{t("Honor", "Apbalvojums")}</h4>
              <p className="border-t border-border pt-3 text-[14.5px] leading-relaxed text-foreground">
                {t(
                  "Kristaps Morbergs' Scholarship of Excellence: annually awarded to 15 selected University of Latvia students for outstanding academic and extracurricular achievements.",
                  "Kristapa Morberga izcilības stipendija: katru gadu tiek piešķirta 15 izraudzītiem Latvijas Universitātes studentiem par izciliem akadēmiskajiem un ārpusstudiju sasniegumiem.",
                )}
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="languages" className="border-t border-b-0 border-border">
          <AccordionTrigger className={trigger}>{t("Languages", "Valodas")}</AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
              {languages.map((lang) => (
                <div key={lang.name} className="border-t border-border py-3 flex justify-between gap-4 text-[15px]">
                  <span className="font-semibold text-white">{lang.name}</span>
                  <span className="text-muted-foreground">{lang.level}</span>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="global" className="border-t border-b-0 border-border">
          <AccordionTrigger className={trigger}>{t("Global Perspective", "Globāls skatījums")}</AccordionTrigger>
          <AccordionContent className="pb-8">
            <blockquote className="text-[17px] leading-relaxed text-white max-w-[60ch] mb-8">
              {t(
                "\"Every culture teaches something new about connection, communication, and creativity. These experiences directly influence how I solve marketing challenges.\"",
                "“Katra kultūra man iemāca ko jaunu par to, kā cilvēki sazinās un rada. Tas tieši ietekmē to, kā risinu mārketinga uzdevumus.”",
              )}
            </blockquote>
            <div className="panel p-4 lg:p-8 mb-8">
              <WorldMap />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7">
              {regions.map((r) => (
                <div key={r.id} className={cell}>
                  <p className="font-bold text-white">{r.name}</p>
                  <p className="text-[14.5px] leading-relaxed text-foreground mt-1">{r.countries}</p>
                  <p className="text-[13px] leading-relaxed text-muted-foreground mt-2">{r.description}</p>
                </div>
              ))}
              <div className={cell}>
                <p className="font-extrabold text-white text-[32px] leading-tight tracking-[-0.03em]">36+</p>
                <p className="text-[13px] text-muted-foreground">{t("countries visited on 4 continents", "apceļotas valstis 4 kontinentos")}</p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
};

export default Credentials;
