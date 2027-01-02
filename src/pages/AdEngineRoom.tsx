import { useEffect, type ReactNode } from "react";
import { BookOpen, Check, Clapperboard, Download, FileText, Folder, FolderOpen, Megaphone, RefreshCw, Search, Video, X, type LucideIcon } from "lucide-react";
import { usePageMeta } from "@/i18n/lang";
import { useReveal } from "@/hooks/use-reveal";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import NewsletterSignup from "@/components/NewsletterSignup";
import LoopClip from "@/components/LoopClip";
import { FactsRow, IconTile, Rail, SectionHeader } from "@/components/system";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import portrait from "@/assets/rihards-portrait.webp";
import filmStill from "@/assets/drama/o1.webp";
import { Link } from "react-router-dom";
import { ads707, barn, chatgpt, course, hero, lessons, months, motor, nails, others, tried } from "@/content/ad-engine-room";

/*
 * Ad Engine Room, the founding page (2 January 2027; he kept the name that day). Twenty places at EUR 390 for the full system,
 * sold before it is packed for others: the page says so, and it says what happens when fewer than ten are sold.
 * LIVE BUT UNLISTED since that day, his choice: noindex (vite.config.ts), not in the menu, the footer or the sitemap.
 * There is no checkout: the form mails him and he answers with an invoice.
 * He asked for examples, the comparison with plain ChatGPT and with agencies, and his own store's results. They live in
 * src/content/ad-engine-room.ts, with where every figure comes from. The counts under the engines were taken from his ad studio.
 * No promise of sales anywhere.
 * The free part is in public/downloads, made by make.sh in "Ad Engine Room", the private folder that holds the product.
 */

const folder: { icon: LucideIcon; name: string; what: string }[] = [
  { icon: FileText, name: "START-HERE", what: "what to type first" },
  { icon: Folder, name: "brain", what: "your product, buyers, costs and results" },
  { icon: Folder, name: "skills", what: "one for each job, from angles to the Monday review" },
  { icon: Folder, name: "library", what: "openings, headlines, carousels, story films" },
  { icon: Folder, name: "prompts", what: "pictures, clips and voices, ready to copy" },
  { icon: Folder, name: "examples", what: "five businesses, from interview to finished ads" },
  { icon: Folder, name: "connect", what: "Meta, Google and the picture tools, step by step" },
];

const steps = [
  { title: "It interviews you", body: "About your product, your buyers, your costs and the words you never use. The answers stay in the folder, so you say it once." },
  { title: "It finds the angles", body: "It looks up what your buyers already tried and why it let them down, then puts ten angles in order." },
  { title: "It makes the ads", body: "Texts, pictures, carousels and films for Meta, or a finished search campaign for Google." },
  { title: "It reads them as a stranger", body: "A second reader who has never heard of you goes through every ad. Whatever they don't understand is written again." },
  { title: "You switch them on", body: "The ads go into your account switched off. Until you say yes, nothing spends money." },
  { title: "On Monday it looks back", body: "Which ad to stop, which to raise and which to leave alone, with the reason. What it learns goes into the next ads." },
];

const engines: { icon: LucideIcon; name: string; what: string; has: string[]; live: string }[] = [
  {
    icon: Megaphone,
    name: "Creative Engine",
    what: "Picture ads and carousels for Facebook and Instagram.",
    has: ["20 openings and 7 kinds of headline", "8 kinds of ad picture", "6 carousel formats", "8 rules for judging a running ad"],
    live: "1 to 21 February",
  },
  {
    icon: Clapperboard,
    name: "Film Engine",
    what: "Talking ads, explainers and short story films.",
    has: ["5 kinds of first picture", "10 story formats", "11 video models compared, with what each is good for", "Ten AI viewers who read the script before you pay to film it"],
    live: "1 to 21 March",
  },
  {
    icon: Search,
    name: "Search Engine",
    what: "Google search campaigns, planned, written and kept clean.",
    has: ["A check whether Google suits you at all", "Campaigns written from your website", "A weekly list of searches to stop paying for", "A lock on the budget, so the AI can't raise it by itself"],
    live: "5 to 25 April",
  },
];

const get: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: FolderOpen, title: "The system folder", body: "It's all plain text, so you can read any file, see why a rule is there and change it for your business." },
  { icon: BookOpen, title: "The Playbook", body: "A PDF that takes you through six builds. Each one ends with something that works, and shows where it usually goes wrong." },
  { icon: Video, title: "Build-along videos", body: "One for every build, filmed while I do it on a product that isn't mine." },
  { icon: RefreshCw, title: "A year of updates", body: "The models and the ad platforms keep changing. When I learn something that changes mine, you get the new files." },
];

const founders = [
  "All three engines, the Playbook and the videos",
  "Three live builds, where you build yours along with me",
  "Each engine on the day it's finished",
  "The small add-ons I'll sell later, at no extra cost",
  "A year of updates",
];

const faqs = [
  {
    q: "Do I have to be technical?",
    a: "No. If you can write a message in Claude or ChatGPT, you can use it. You install one file and type what you want in your own words.",
  },
  {
    q: "Claude or Codex?",
    a: "Whichever you already use. Both read the same files. Codex comes with ChatGPT Plus, and the system also works in the ordinary Claude app.",
  },
  {
    q: "What else will I pay for?",
    a: "Claude Pro or ChatGPT Plus, $20 a month each, and then the pictures, voices and clips you make. A picture costs cents. A film costs more, and the system tells you the price before it starts. Your ad budget is separate.",
  },
  {
    q: "Can't I just ask Claude to write my ads?",
    a: "You can, and for one ad this week that's enough. The difference shows after that: the system remembers your buyers, knows openings that have sold, lets a second reader throw out the weak ads and keeps what the results taught it. Try the free Angle Finder on your own product and compare.",
  },
  {
    q: "Will I sell more?",
    a: "I can't promise that. Your product, your price and your page decide it too. What you get is more good ads to test, made faster, and a clear sign when it's time to stop one.",
  },
  {
    q: "Which language is it in?",
    a: "The files are in English, and Claude and Codex write the ads in your language. I'll settle the language of the live builds with the founders: Latvian if everybody speaks it, English if not.",
  },
  {
    q: "Does it connect to my ad accounts?",
    a: "Yes, where Meta and Google allow it. Meta hasn't opened its connection to every account yet, so every step also works by copy and paste.",
  },
  {
    q: "I run an agency. Can I use it for clients?",
    a: "A founding place covers your own business. A licence for agencies comes in spring. Write to me if you want to be one of the first five.",
  },
];

const compare: { row: string; chat: ReactNode; agency: ReactNode; room: ReactNode }[] = [
  { row: "It starts from", chat: "One sentence, and its own guesses", agency: "A briefing with you", room: "An interview about your business, then what your buyers already tried" },
  { row: "You get", chat: "One obvious idea, in the words every shop uses", agency: "What your package covers", room: "Ten reasons to buy, in order, and finished ads for the best ones" },
  { row: "Who checks it", chat: "You", agency: "Their account manager", room: "A second AI that has never heard of you, then you" },
  { row: "After the ads run", chat: "You bring the numbers back yourself, or it never hears about them", agency: "They learn from the results, and the lesson stays with them", room: "The results go into your folder and change the next ads" },
  { row: "Your time", chat: "Yours, for every single ad", agency: "The least of the three", room: "Three builds, then a review on Mondays" },
  { row: "When you stop", chat: "You have a long chat", agency: "They take what they know about your buyers with them", room: "Every file stays yours" },
  { row: "First year", chat: "$240", agency: "From $9,000, and many want a commitment of 3 to 6 months", room: "€390 once as a founder, and $240 for Claude or ChatGPT" },
];

const fit = {
  yes: [
    "You sell something people already buy, online or in your town.",
    "You, or somebody on your team, will sit down for the builds and do your part.",
    "You'd rather own the way your ads get made than pay for it every month.",
  ],
  no: [
    "You want somebody else to do all of it. That's an agency, and a good one is worth its money.",
    "You haven't sold anything yet. Ads won't fix that.",
    "You need it this month. The first engine opens in February.",
  ],
};

/** The one action on the page: every main button says and does this. */
const Cta = ({ className = "btn-primary" }: { className?: string }) => (
  <a href="#contact" className={className}>Reserve a founding place</a>
);

/** `band` sets the section on a full-width raised strip, as on /drama-ads. */
const Section = ({ id, band = false, children }: { id: string; band?: boolean; children: ReactNode }) => {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <section id={id} className={band ? "mt-[72px] md:mt-[112px] bg-card border-y border-border py-[72px] md:py-[112px]" : "section"}>
      <div ref={reveal.ref} className={`container ${reveal.className}`}>{children}</div>
    </section>
  );
};

const Typed = ({ children }: { children: ReactNode }) => (
  <p className="rounded-[10px] border border-brand-edge bg-background px-4 py-3 text-[15px] leading-relaxed text-white">{children}</p>
);

/** A finished ad, with the reason behind it underneath. */
const AdCard = ({ ad }: { ad: { img: string; alt: string; title: string; body: string } }) => (
  <figure>
    <img src={ad.img} alt={ad.alt} width={800} height={1000} loading="lazy" className="w-full aspect-[4/5] object-cover rounded-[10px] border border-border" />
    <figcaption className="mt-4">
      <span className="block text-[16px] font-bold leading-snug text-white">{ad.title}</span>
      <span className="mt-1 block text-[15px] leading-relaxed text-foreground">{ad.body}</span>
    </figcaption>
  </figure>
);

/** Sales per month, one bar each. */
const MonthBars = () => {
  const max = Math.max(...months.map(([, n]) => n));
  return (
    <ul className="flex items-end gap-1.5 sm:gap-4 border-b border-brand-outline">
      {months.map(([m, n]) => (
        <li key={m} className="flex-1 min-w-0 text-center">
          <span className="block text-[11px] sm:text-[14px] font-semibold text-white tabular-nums">${(n / 1000).toFixed(1)}K</span>
          <span aria-hidden="true" className="mt-2 block rounded-t-[4px] bg-brand-cyan" style={{ height: `${Math.round((n / max) * 168)}px` }} />
          <span className="sr-only">in {m}</span>
        </li>
      ))}
    </ul>
  );
};

/** Every ad that got money, one square each: the ten best, the rest that sold, and the ones that sold nothing. */
const AdSquares = () => {
  const cols = 36;
  const { top, sold, none } = ads707;
  const squares = (from: number, count: number) =>
    Array.from({ length: count }, (_, i) => `M${((from + i) % cols) * 10} ${Math.floor((from + i) / cols) * 10}h7.5v7.5h-7.5z`).join("");
  return (
    <svg viewBox={`0 0 ${cols * 10 - 2.5} ${Math.ceil((top + sold + none) / cols) * 10 - 2.5}`} className="w-full" role="img" aria-label={`${top + sold + none} ads: ${top} brought 62% of the sales, ${sold} brought the rest, ${none} sold nothing`}>
      <path d={squares(0, top)} className="fill-brand-cyan" />
      <path d={squares(top, sold)} fill="#d4d4d4" />
      <path d={squares(top + sold, none)} className="fill-brand-outline" />
    </svg>
  );
};

/** The folder the system lives in. */
const FolderPanel = () => (
  <figure className="panel p-5 md:p-6">
    <p className="flex items-center gap-2.5 text-[15px] font-semibold text-white">
      <FolderOpen className="h-[18px] w-[18px] text-brand-cyan" strokeWidth={1.5} aria-hidden="true" />
      ad-engine-room
    </p>
    <ul className="mt-3 ml-[8px] border-l border-brand-edge">
      {folder.map(({ icon: Icon, name, what }) => (
        <li key={name} className="flex gap-2.5 py-[7px] pl-5 text-[14px] leading-snug">
          <Icon className="mt-[2px] h-4 w-4 flex-none text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
          <span>
            <span className="font-semibold text-white">{name}</span>
            <span className="block text-muted-foreground">{what}</span>
          </span>
        </li>
      ))}
    </ul>
  </figure>
);

const Downloads = () => (
  <>
    <p className="text-xl font-bold text-white">Here it is.</p>
    <p className="mt-2 text-[15px] leading-relaxed text-foreground">Start with the guide. It takes you from the download to your first ten angles.</p>
    <div className="mt-5 flex flex-col gap-3">
      <a href="/downloads/angle-finder-guide.pdf" className="btn-primary">
        <FileText className="h-4 w-4" aria-hidden="true" />
        Open the guide
      </a>
      <a href="/downloads/angle-finder.zip" download className="btn-secondary">
        <Download className="h-4 w-4" aria-hidden="true" />
        Download the Angle Finder
      </a>
    </div>
    <p className="mt-4 text-sm text-muted-foreground">
      Don't want to install anything?{" "}
      <a className="text-link" href="/downloads/angle-finder.txt" target="_blank" rel="noopener noreferrer">Copy it as text</a> and paste it into any AI chat.
    </p>
  </>
);

const AdEngineRoom = () => {
  usePageMeta(
    "Ad Engine Room: the AI ad system for your own Claude or Codex",
    "The AI ad system that runs our stores, packed so you can build it in your own Claude or Codex. 20 founding places at €390 until 31 January.",
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section id="top" className="container pt-[104px] md:pt-[128px]">
          <div className="grid md:grid-cols-[1.35fr_1fr] items-center gap-12">
            <div className="text-center md:text-left">
              <p className="text-[13px] font-light uppercase tracking-[.5em] text-[#b4b4c0]">Ad Engine Room</p>
              <h1 className="mt-5 text-[34px] md:text-[46px] leading-[1.1] text-balance">
                The AI ad system that runs our stores. <span className="text-brand-cyan">Now build it in your own Claude or Codex.</span>
              </h1>
              <p className="mt-6 text-[17px] leading-relaxed text-foreground">
                Tell it what you sell. It finds out why people would buy, makes the ads and learns from the ones that sold. You get every
                file, and a playbook that shows you how to build it and change it.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-3">
                <Cta />
                <a href="#angle-finder" className="more">Try one part free</a>
              </div>
              <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
                <span className="text-white">20 places at €390</span>, until 31 January. The finished system will cost €790.
              </p>
            </div>
            <figure className="w-full max-w-[420px] mx-auto">
              <Typed>Make me ads for this product</Typed>
              <ul className="mt-3 grid grid-cols-2 gap-3">
                {hero.map((h) => (
                  <li key={h.img}>
                    <img src={h.img} alt={h.alt} width={800} height={1000} className="w-full aspect-[4/5] object-cover rounded-[10px] border border-border" />
                  </li>
                ))}
              </ul>
            </figure>
          </div>
          <p className="mt-[72px] text-center text-[15px] text-muted-foreground">
            My own sci-fi crew portrait store, July to December 2026
          </p>
          <FactsRow
            className="mt-5"
            facts={[
              ["$181K", "in sales, its first six months"],
              ["3,197", "orders"],
              ["$2.65", "in sales for every $1 of Meta ads"],
              ["707", "Meta ads tested"],
            ]}
          />
        </section>

        <Section id="difference">
          <SectionHeader
            kicker="Same course, two answers"
            title="You've scrolled past this ad a hundred times."
            lead="I gave ChatGPT and the system the same made-up product: an online Excel course for accountants, 150 euros, 6 lessons."
          />
          <div className="mt-14 panel p-6 lg:p-8 grid md:grid-cols-[300px_1fr] gap-8 md:gap-10 items-center">
            <img src={chatgpt.img} alt={chatgpt.alt} width={800} height={1000} loading="lazy" className="w-full max-w-[300px] mx-auto aspect-[4/5] object-cover rounded-[10px] border border-border" />
            <div>
              <h3 className="text-[22px]">What ChatGPT made</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground">
                The text with it starts: "{chatgpt.opens}"
              </p>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {chatgpt.faults.map((f) => (
                  <li key={f} className="py-3 text-[16px] leading-snug text-white">{f}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted-foreground">ChatGPT's models, first answer, 2 January 2027.</p>
            </div>
          </div>
          <div className="mt-7 panel border-t-2 border-t-brand-cyan p-6 lg:p-8">
            <h3 className="text-[22px]">What the system made</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-foreground max-w-[640px]">
              First it looked up what accountants had already tried, and how that let them down.
            </p>
            <ul className="mt-5 grid sm:grid-cols-2 gap-x-10 border-b border-border">
              {tried.map((t) => (
                <li key={t.what} className="border-t border-border py-3.5 text-[15px] leading-snug text-foreground">
                  <span className="block font-semibold text-white">{t.what}</span>
                  <span className="mt-1 block">{t.failed}</span>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-[15px] leading-relaxed text-foreground max-w-[640px]">
              Then it wrote ten reasons to buy, each for a different accountant. These are three of them, as ads.
            </p>
            {/* A row that swipes on phones, three across from there. */}
            <ul tabIndex={0} aria-label="Three ads for the Excel course" className="mt-6 flex sm:grid sm:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {course.map((a) => <li key={a.title} className="shrink-0 basis-[84%] snap-start"><AdCard ad={a} /></li>)}
            </ul>
            <p className="mt-8 border-t border-border pt-5 text-[15px] leading-relaxed text-foreground">
              It also said when to leave the first one alone: only run it if students work on their own files in at least one lesson.{" "}
              <a href="#angle-finder" className="text-link">Try this part on your product, free</a>
            </p>
          </div>
        </Section>

        <Section id="compare" band>
          <SectionHeader kicker="Your three options" title="A chat hands you one ad. An agency hands you a bill every month." />
          {/* On phones every row becomes a block of its own, with the name of the option beside each answer. */}
          <table className="mt-14 block md:table w-full text-left text-[15px] leading-snug md:table-fixed md:border-separate md:border-spacing-0">
            <thead className="hidden md:table-header-group">
              <tr>
                <td className="w-[17%]" />
                <th scope="col" className="w-[24%] px-5 pb-5 align-bottom text-[17px] font-bold text-white">ChatGPT or Claude on its own</th>
                <th scope="col" className="w-[25%] px-5 pb-5 align-bottom text-[17px] font-bold text-white">An agency</th>
                <th scope="col" className="px-5 pb-5 pt-5 align-bottom rounded-t-[10px] border border-b-0 border-brand-edge border-t-2 border-t-brand-cyan bg-background text-[17px] font-bold text-white">Ad Engine Room</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {compare.map((c, i) => {
                const cell = "grid grid-cols-[104px_1fr] gap-3 py-2 md:table-cell md:px-5 md:py-4 md:align-top md:border-t md:border-border";
                const who = (name: string) => <span className="md:hidden text-muted-foreground">{name}</span>;
                return (
                  <tr key={c.row} className="block md:table-row border-t border-border pt-5 pb-4 md:p-0">
                    <th scope="row" className="block md:table-cell pb-2 md:py-4 md:pr-4 md:align-top md:border-t md:border-border text-[17px] md:text-[15px] font-bold md:font-semibold text-white">{c.row}</th>
                    <td className={cell}>{who("Chat")}<span className="text-foreground">{c.chat}</span></td>
                    <td className={cell}>{who("Agency")}<span className="text-foreground">{c.agency}</span></td>
                    <td className={`${cell} max-md:-mx-3 max-md:px-3 max-md:rounded-[8px] bg-background md:border-x md:border-x-brand-edge ${i === compare.length - 1 ? "md:border-b md:border-b-brand-edge md:rounded-b-[10px]" : ""}`}>
                      <span className="md:hidden font-semibold text-brand-cyan">This</span>
                      <span className="font-semibold text-white">{c.room}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-7 text-sm leading-relaxed text-muted-foreground max-w-[760px]">
            Your ad budget comes on top in all three. ChatGPT Plus and Claude Pro cost $20 a month. Agency prices:{" "}
            <a className="text-link" href="https://www.webfx.com/ppc/pricing/" target="_blank" rel="noopener noreferrer">WebFX</a>, from $750 a month,
            and the contract length from{" "}
            <a className="text-link" href="https://lineardesign.com/blog/facebook-ads-management-pricing-guide/" target="_blank" rel="noopener noreferrer">Linear Design's price guide</a>, both read on 2 January 2027.
          </p>
          <div className="mt-10 text-center"><Cta /></div>
        </Section>

        <Section id="examples">
          <SectionHeader
            kicker="Made with it"
            title="Ads it has made, and the reason behind each one."
            lead="Motor Portraits is one of my own stores. It turns a photo of your car, truck or boat into an oil-style portrait on canvas."
          />
          <div className="mt-14 panel p-6 lg:p-8 grid md:grid-cols-[1fr_1.05fr] gap-8 lg:gap-12 items-center">
            <img src={barn.img} alt={barn.alt} width={800} height={1000} loading="lazy" className="w-full aspect-[4/5] object-cover rounded-[10px] border border-border" />
            <div>
              <h3 className="text-[22px]">How this one was made</h3>
              <dl className="mt-5 divide-y divide-border border-y border-border">
                {barn.parts.map(([k, v]) => (
                  <div key={k} className="py-3.5">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-[16px] leading-relaxed text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <h3 className="mt-16 text-[22px]">Six more, each for somebody else</h3>
          <Rail label="Ads for Motor Portraits" noun="ad" className="mt-6">
            {motor.map((a) => <AdCard key={a.title} ad={a} />)}
          </Rail>

          <h3 className="mt-16 text-[22px]">A carousel that makes people swipe</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground max-w-[640px]">
            The first card asks a question and only the last one answers it. If a card gives no reason to see the next, it's written again.
          </p>
          <ul className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {nails.imgs.map((src, i) => (
              <li key={src}>
                <img src={src} alt={nails.alts[i]} width={560} height={560} loading="lazy" className="w-full aspect-square object-cover rounded-[10px] border border-border" />
              </li>
            ))}
          </ul>

          <h3 className="mt-20 text-[22px]">Three businesses I made up</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground max-w-[640px]">
            To see if it works for shops that aren't mine. The complaints it found are real, and so are the ads.
          </p>
          <ul className="mt-8">
            {others.map((o) => (
              <li key={o.name} className="grid md:grid-cols-[1fr_2fr] gap-x-10 gap-y-6 border-t border-border py-9">
                <div>
                  <h4 className="text-[19px] font-bold text-white">{o.name}</h4>
                  <p className="mt-4 text-sm text-muted-foreground">What it found</p>
                  <p className="mt-1 text-[16px] leading-relaxed text-foreground">{o.found}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 md:gap-6">
                  {o.ads.map((a) => <AdCard key={a.title} ad={a} />)}
                </div>
              </li>
            ))}
          </ul>

          <div className="panel p-6 lg:p-8 grid md:grid-cols-[200px_1fr] gap-8 lg:gap-12 items-center">
            <div className="w-full max-w-[200px] mx-auto">
              <LoopClip src="/video/drama/opening-1.mp4" poster={filmStill} label="The opening of Helmet Hair, a story film for Motor Portraits" />
            </div>
            <div>
              <h3 className="text-[22px]">Films come out of it too</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-foreground max-w-[520px]">
                This is how Helmet Hair opens, a story film for the same store: script, voices, every shot and the cut. In the Film Engine
                ten AI viewers read the script first and say where they would stop watching, while changing it is still free.
              </p>
              <Link to="/drama-ads" className="more mt-5">Watch the whole film →</Link>
            </div>
          </div>
        </Section>

        <Section id="results" band>
          <SectionHeader
            kicker="My own money"
            title="Ten ads brought 62% of the sales."
            lead="I started my sci-fi crew portrait store in July 2026, and I pay for every ad in it. This is what its first six months taught me."
          />
          <div className="mt-14 grid lg:grid-cols-2 gap-7">
            <figure className="panel bg-background min-w-0 p-6 lg:p-8 flex flex-col">
              <h3 className="text-[19px]">Sales per month</h3>
              <p className="mt-2 mb-8 text-[15px] leading-relaxed text-foreground">December sold eleven times as much as July.</p>
              <div className="mt-auto">
                <MonthBars />
                <div aria-hidden="true" className="mt-2 flex gap-1.5 sm:gap-4 text-center text-[13px] text-muted-foreground">
                  {months.map(([m]) => <span key={m} className="flex-1 min-w-0">{m}</span>)}
                </div>
              </div>
            </figure>
            <figure className="panel bg-background min-w-0 p-6 lg:p-8">
              <h3 className="text-[19px]">Every ad that got any money</h3>
              <p className="mt-2 mb-6 text-[15px] leading-relaxed text-foreground">
                The ones that sold nothing took 6% of the budget, all 540 of them together, because they were cheap to try.
              </p>
              <AdSquares />
              <figcaption className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-foreground">
                {[
                  ["bg-brand-cyan", `${ads707.top} brought 62% of the sales`],
                  ["bg-foreground", `${ads707.sold} brought the rest`],
                  ["bg-brand-outline", `${ads707.none} sold nothing`],
                ].map(([c, t]) => (
                  <span key={t} className="flex items-center gap-2"><span aria-hidden="true" className={`h-3 w-3 rounded-[2px] ${c}`} />{t}</span>
                ))}
              </figcaption>
            </figure>
          </div>
          <p className="mt-10 mx-auto max-w-[680px] text-center text-[19px] md:text-[21px] leading-relaxed text-white">
            I couldn't have picked those ten in advance. So the system makes many different ads, spends little on each and stops the weak ones early.
          </p>

          <h3 className="mt-16 text-[22px]">What sold, and the rule it left in the system</h3>
          <table className="mt-6 block md:table w-full text-left text-[15px] leading-snug">
            <thead className="hidden md:table-header-group text-sm text-muted-foreground">
              <tr>
                {["The ad", "Sales", "Cost per sale", "Back per $1", "The rule now"].map((h) => (
                  <th key={h} scope="col" className="pb-3 pr-6 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {lessons.map((l) => (
                <tr key={l.ad} className="grid grid-cols-3 md:table-row border-t border-border py-5">
                  <th scope="row" className="col-span-3 md:w-[27%] pb-3 md:py-4 md:pr-6 md:align-top text-[16px] md:text-[15px] font-semibold text-white">{l.ad}</th>
                  {[["Sales", String(l.sales)], ["Cost per sale", l.cost], ["Back per $1", l.back]].map(([h, v]) => (
                    <td key={h} className="md:py-4 md:pr-6 md:align-top text-white tabular-nums md:whitespace-nowrap">
                      <span className="block md:hidden text-[13px] text-muted-foreground">{h}</span>
                      {v ?? "–"}
                    </td>
                  ))}
                  <td className="col-span-3 pt-3 md:py-4 md:align-top text-foreground">{l.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 border-t border-border pt-6 text-[15px] leading-relaxed text-foreground max-w-[760px]">
            Google search brought another $21,748 in sales from $4,357 of ads. Almost two thirds of it came from people who typed the
            store's name, so that's the first campaign the Search Engine builds.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">From Shopify, Meta and Google, 1 July to 31 December 2026, read on 2 January 2027.</p>
          <div className="mt-10 text-center"><Cta /></div>
        </Section>

        <Section id="how">
          <SectionHeader kicker="How it works" title="One sentence from you starts all of it." />
          <ol className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-border pt-5">
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-[19px]">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="founding" band>
          <SectionHeader
            kicker="Founding places"
            title="Build it with me, at half the price."
            lead="The system works in my studio today, tied to my own stores. From February I pack it for everyone else, live, and twenty founders build theirs along with me. One month at an agency usually costs more than this does once."
          />
          <div className="mt-14 grid lg:grid-cols-[1.2fr_1fr] gap-7 items-stretch">
            <div className="panel bg-background border-t-2 border-t-brand-cyan p-6 lg:p-8 flex flex-col">
              <h3 className="text-xl">Full Ad Engine Room</h3>
              <p className="mt-4 text-[15px] text-muted-foreground">
                <span className="mr-2 text-[52px] font-extrabold leading-none tracking-[-0.03em] text-white">€390</span>
                once, plus VAT
              </p>
              <p className="mt-2 text-[15px] text-muted-foreground">€471.90 with Latvian VAT. €790 plus VAT once it's finished.</p>
              <ul className="mt-6 mb-8 space-y-3">
                {founders.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] leading-relaxed text-foreground">
                    <Check className="mt-1 h-4 w-4 flex-none text-brand-cyan" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <Cta className="btn-primary mt-auto w-full" />
            </div>
            <div className="panel bg-background p-6 lg:p-8">
              <h3 className="text-xl">When you get your money back</h3>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                <li className="py-4">
                  <p className="font-semibold text-white">Fewer than ten founders by 31 January</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-foreground">I don't build it, and everybody gets the full amount back.</p>
                </li>
                <li className="py-4">
                  <p className="font-semibold text-white">An engine is late</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-foreground">If it isn't in your folder a week after its live build ends, you can have your money back.</p>
                </li>
              </ul>
              <h3 className="mt-8 text-xl">How to get a place</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground">
                Fill in the form below. I answer with an invoice, and the place is yours when it's paid. Nothing is charged on this page.
              </p>
            </div>
          </div>
        </Section>

        <Section id="engines">
          <SectionHeader kicker="Three engines" title="You get all three, one at a time." lead="They share one brain, so you explain your business once. The numbers are what my own studio works with today." />
          <ul className="mt-14 grid lg:grid-cols-3 gap-7">
            {engines.map((e) => (
              <li key={e.name} className="panel p-6 lg:p-7 flex flex-col">
                <IconTile icon={e.icon} />
                <h3 className="mt-5 text-xl">{e.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground">{e.what}</p>
                <ul className="mt-5 mb-6 space-y-2.5 border-t border-border pt-5">
                  {e.has.map((h) => (
                    <li key={h} className="flex gap-2.5 text-[15px] leading-snug text-foreground">
                      <Check className="mt-[3px] h-4 w-4 flex-none text-brand-cyan" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto text-sm text-muted-foreground">
                  Built live <span className="text-white">{e.live}</span>
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="get">
          <SectionHeader kicker="What you keep" title="Nothing to rent. The files are yours." />
          <div className="mt-14 grid lg:grid-cols-[1fr_1.15fr] gap-12 items-center">
            <FolderPanel />
            <ul className="space-y-8">
              {get.map((g) => (
                <li key={g.title} className="flex gap-5">
                  <IconTile icon={g.icon} />
                  <div>
                    <h3 className="text-[19px]">{g.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{g.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="fit">
          <SectionHeader kicker="An honest check" title="Who should take a place, and who shouldn't." />
          <div className="mt-14 grid md:grid-cols-2 gap-7">
            {([["Take a place if", fit.yes, Check, "text-brand-cyan"], ["Leave it if", fit.no, X, "text-muted-foreground"]] as const).map(([title, items, Icon, tone]) => (
              <div key={title} className="panel p-6 lg:p-8">
                <h3 className="text-xl">{title}</h3>
                <ul className="mt-5 space-y-4">
                  {items.map((f) => (
                    <li key={f} className="flex gap-3 text-[16px] leading-relaxed text-foreground">
                      <Icon className={`mt-1.5 h-4 w-4 flex-none ${tone}`} aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="angle-finder">
          <div className="panel border-t-2 border-t-brand-cyan p-6 lg:p-10 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-start">
            <div>
              <h2 className="text-[28px] md:text-[36px] leading-[1.12]">Not sure yet? Take the first part for free.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-foreground">
                The Angle Finder is the part that looked up those accountants. Give it one sentence about your product and it comes back with
                ten reasons to buy, in order, with links to the pages it read and what your competitors say today.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-foreground">
                It works in Claude, in Codex or pasted into any AI chat. The guide has the whole answer about the Excel course.
              </p>
            </div>
            <div>
              {/* The one-line form, stacked: this column is too narrow for a field beside a button. */}
              <div className="[&_form>div]:sm:flex-col">
                <NewsletterSignup source="angle-finder" intro={false} compact action="Get the Angle Finder" done={<Downloads />} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                You also get my weekly email on running ads with AI. One click ends it.
              </p>
            </div>
          </div>
        </Section>

        <Section id="me" band>
          <div className="grid md:grid-cols-[220px_1fr] items-center gap-10 md:gap-14 max-w-[860px] mx-auto">
            <img src={portrait} alt="Rihards Zeila" width={220} height={220} loading="lazy" className="h-[180px] w-[180px] md:h-[220px] md:w-[220px] mx-auto rounded-full border-[3px] border-brand-cyan object-cover" />
            <div>
              <h2 className="text-[28px] md:text-[36px] leading-[1.12] text-center md:text-left">I built it because I pay for the ads myself.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-foreground">
                I'm Rihards. I've bought ads for 12 years, handled up to $5M a year, and taught it for five years on the Riga Business
                School MBA. I also run my own online stores. When an ad of mine fails, it's my money, so the reason goes into the system.
              </p>
            </div>
          </div>
        </Section>

        <Section id="faq">
          <SectionHeader kicker="Questions" title="What you may be wondering." />
          <Accordion type="single" collapsible defaultValue="q0" className="mt-14 max-w-[820px] mx-auto border-b border-border">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`} className="border-t border-b-0 border-border">
                <AccordionTrigger className="justify-between gap-6 text-left text-lg font-bold text-white tracking-[-0.015em] py-5 hover:no-underline hover:text-brand-cyan">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-relaxed text-foreground pb-6 max-w-[68ch]">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <ContactForm
          type="ad-engine-room"
          short
          title="Take one of the twenty places."
          intro="Next month you can type the same sentence into ChatGPT and get the same ad, or open the first engine in your own folder. Tell me what you sell. You get the invoice by email, or an honest no if this won't help your business."
          field="What you sell"
          placeholder="A link to your shop or page, and how you make your ads today"
          action="Reserve a founding place"
        />
      </main>
      <Footer />
    </div>
  );
};

export default AdEngineRoom;
