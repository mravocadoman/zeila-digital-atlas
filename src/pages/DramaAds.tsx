import { useEffect } from "react";
import {
  Camera, Check, Clapperboard, DoorOpen, FileText, Gavel, HeartCrack, Megaphone, MessageCircle, Palette, Search,
  Smartphone, Tv,
  type LucideIcon,
} from "lucide-react";
import { usePageMeta } from "@/i18n/lang";
import { useReveal } from "@/hooks/use-reveal";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { CtaBand, FactsRow, IconTile, Rail, SectionHeader, SubHead } from "@/components/system";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import portrait from "@/assets/rihards-portrait.webp";
import o1 from "@/assets/drama/o1c.webp";
import o2 from "@/assets/drama/o2a.webp";
import o3 from "@/assets/drama/o3c.webp";
import o4 from "@/assets/drama/o4a.webp";
import o5 from "@/assets/drama/o5a.webp";
import s04 from "@/assets/drama/s04.webp";
import s07 from "@/assets/drama/s07.webp";
import s13 from "@/assets/drama/s13.webp";
import s14 from "@/assets/drama/s14.webp";
import s17 from "@/assets/drama/s17.webp";
import s22 from "@/assets/drama/s22.webp";
import s29 from "@/assets/drama/s29.webp";
import s33 from "@/assets/drama/s33.webp";
import s34 from "@/assets/drama/s34.webp";
import a3dDog from "@/assets/drama/a-3d-dog.webp";
import a3dSnore from "@/assets/drama/a-3d-snore.webp";
import aClay from "@/assets/drama/a-clay.webp";
import aCartoon from "@/assets/drama/a-cartoon.webp";
import aAnime from "@/assets/drama/a-anime.webp";
import aFelt from "@/assets/drama/a-felt.webp";

/*
 * The AI drama ads offer (Rihards, 2026-12-27). The frames are the storyboard of "Helmet Hair", the first story film,
 * written for Motor Portraits. Nothing has been filmed or run as an ad yet, and the page says so: when the film is done,
 * put it in the "One film" section, and add numbers only once an ad has produced them.
 * Prices are set under the published rates of AI video studios (December 2026: 1 minute $900 to $3,000, 3 minutes $2,700 to $5,000, 6 minutes
 * $5,400 to $8,000). The preview tags in vite.config.ts repeat the title and description.
 */
const openings: { img: string; line: string; who: string }[] = [
  { img: o1, line: "Her swimsuit's in my hand.", who: "Walt, husband" },
  { img: o2, line: "Is he still standing there?", who: "Bev, his wife" },
  { img: o3, line: "When I find the bike, I find the fella.", who: "Walt" },
  { img: o4, line: "Nine years on this show. It's always a man.", who: "Carla, producer" },
  { img: o5, line: "Tuesday, flat. Thursday, flat. Sunday, lovely.", who: "Walt, on his wife's hair" },
];

const beats: { img: string; at: string; what: string; line?: string; product?: boolean }[] = [
  { img: s04, at: "0:18", what: "A husband tells a TV crew why he is having his wife followed.", line: "Forty-one years. She's started humming." },
  { img: s07, at: "0:25", what: "They tail her at dawn. A garbage truck cuts in and she is gone." },
  { img: s13, at: "0:41", what: "He goes home beaten. There is a parcel on the porch with her name on it.", product: true },
  { img: s14, at: "0:44", what: "The product is now his only clue.", line: "We don't own a motorcycle." },
  { img: s17, at: "0:52", what: "The crew spots riding-school cones in the painting.", line: "So he's a teacher." },
  { img: s22, at: "1:03", what: "He marches in to find the man. The rider takes off her helmet." },
  { img: s29, at: "1:23", what: "She asked him for a motorcycle in 1989.", line: "You laughed till you had to sit down." },
  { img: s33, at: "1:34", what: "He asks whether it takes two. It does." },
  { img: s34, at: "1:37", what: "Only now does anybody ask where the painting came from.", line: "My truck, on canvas. Who did this?" },
];

/**
 * Six animated looks, each with its own story idea. Drawn for this page (2026-12-27), no client and no film behind them, and
 * the page says so. Never name a film studio here: the looks are described, not borrowed.
 */
const animated: { img: string; style: string; line: string; what: string; sells: string }[] = [
  { img: a3dSnore, style: "3D animation", line: "Forty years, Harold. One of us is moving out.", what: "She has tried earplugs, the sofa and her sister's house.", sells: "a pillow" },
  { img: a3dDog, style: "3D animation", line: "You smell of another dog.", what: "He was only gone two hours. The dog wants names.", sells: "dog treats" },
  { img: aCartoon, style: "Hand-drawn cartoon", line: "At least he listens to me, Gary.", what: "A marriage in trouble, and the one they both get on with.", sells: "a robot vacuum" },
  { img: aClay, style: "Clay", line: "There was half a jar left on Friday.", what: "Someone finished the good coffee. Nobody leaves until she knows who.", sells: "coffee" },
  { img: aAnime, style: "Anime", line: "Thirty summers. What are you feeding them?", what: "Two neighbours, one fence, and a grudge over tomatoes.", sells: "plant food" },
  { img: aFelt, style: "Felt puppets", line: "Two weeks in Spain, Your Honour. Not one drop.", what: "The houseplants take their owner to court.", sells: "a self-watering pot" },
];

/** Two ads of this kind, measured shot by shot (2026-12-26 and 27): seconds of story, story with the product in it, plain selling. */
const measured = [
  { name: "A supplement ad, 5:44 long", total: 344, product: 204, sell: 318, at: "3:24" },
  { name: "A hidden-camera ad, 4:08 long", total: 248, product: 132, sell: 223, at: "2:12" },
];

/**
 * Koriderm's 20 most-shown live ads, in Meta's own order (Ad Library, all countries, sorted by impressions, read
 * 2026-12-27): length in seconds and first day. The 18th has no video. It is a snapshot, so keep the date on the page.
 */
const LONG = 180;
const live: [number, string][] = [
  [406, "23 Oct"], [372, "19 Oct"], [60, "10 Sep"], [273, "10 Sep"], [970, "22 Dec"],
  [220, "16 Dec"], [381, "12 Nov"], [92, "28 Aug"], [25, "10 Dec"], [1238, "20 Dec"],
  [404, "22 Nov"], [404, "13 Oct"], [86, "18 Oct"], [102, "24 Nov"], [970, "22 Dec"],
  [182, "24 Nov"], [37, "3 Nov"], [0, "11 Dec"], [667, "30 Oct"], [363, "23 Nov"],
];
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
const liveMax = Math.max(...live.map(([n]) => n));

/** What a script and a finished cut are held against. */
const checks: { icon: LucideIcon; title: string; items: string[] }[] = [
  {
    icon: FileText,
    title: "The script, before I film",
    items: [
      "The first line leaves you with a question.",
      "You see the problem happen. Nobody announces it.",
      "Something believable is at stake: a marriage, a job, a Sunday lunch.",
      "The product arrives through a person or a clue, never a sales pitch.",
      "One scene explains in plain words why the product works. That scene does the selling.",
      "The story ends before the offer starts.",
    ],
  },
  {
    icon: Clapperboard,
    title: "The cut, before you get it",
    items: [
      "Every face is the same person from the first shot to the last.",
      "Voices sound like the room they are in, not like a studio.",
      "People blink, shift and look away while they talk.",
      "Each reaction lands on the line that caused it.",
      "You can follow the turn with the sound off.",
      "The last ten seconds still sound like the same film.",
    ],
  },
];

/** Everything handed over with the six-minute film. The counts in `plans` and the hero follow from this list. */
const delivered: { icon: LucideIcon; title: string; items: [string, string][] }[] = [
  {
    icon: FileText,
    title: "Before filming",
    items: [
      ["Five story ideas", "Written for your product. You film one and keep the other four."],
      ["A full script", "Read cold by a second AI that knows nothing about it, then rewritten wherever it got lost."],
      ["A cast of your own", "Invented people who look like your buyers. Bring them back in the next film."],
      ["A voice for each of them", "Several takes of every line, so the joke lands."],
      ["A drawn frame for every shot", "Well over a hundred on a six-minute film. You approve them before I film."],
    ],
  },
  {
    icon: Clapperboard,
    title: "The film",
    items: [
      ["Up to six minutes, finished", "Filmed and cut, with voices and sound. Faulty shots are made again at my cost."],
      ["Five openings", "That gives you five complete ads to test against each other."],
      ["A 60-second cut", "The same story for the places that want it short."],
      ["Two sizes of each", "Vertical for Reels and Stories, 4:5 for the feed."],
      ["With and without captions", "So you can translate it or reuse it later."],
    ],
  },
  {
    icon: Megaphone,
    title: "Everything to run it",
    items: [
      ["Five ad texts, five headlines", "Each one sells from a different angle."],
      ["Ten stills from the film", "Ready to use as image ads for people who watched."],
      ["A test plan", "What to run first, on what budget, when to switch an ad off, and what to change once one works."],
      ["A call two weeks in", "We look at your numbers together and decide what to change."],
      ["Full rights", "Every file is yours, on any channel, with no end date."],
    ],
  },
];

const shapes: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Camera, title: "Hidden-camera show", body: "A crew follows somebody who suspects something." },
  { icon: DoorOpen, title: "Doorbell footage", body: "The same porch, day after day. Nobody knows they are being watched." },
  { icon: Gavel, title: "Small-claims court", body: "Two people, one silly case, and evidence held up to a tired judge." },
  { icon: Tv, title: "Family confessionals", body: "Everyone tells the camera a different version." },
  { icon: Search, title: "True crime", body: "One tiny household mystery, told with complete seriousness." },
  { icon: Smartphone, title: "Someone who keeps filming", body: "The sister whose phone is always on, even when she is told to stop." },
  { icon: HeartCrack, title: "Straight drama", body: "Shot like a film, with looks, silences and things left unsaid." },
  { icon: Palette, title: "Animated drama", body: "The same quarrels and secrets, played by cartoon characters." },
  { icon: MessageCircle, title: "Text messages", body: "Two people, one chat, read out loud. Good for things nobody says to a face." },
];

const steps = [
  { title: "Tell me what you sell", body: "Your product page, a few photos and what you are not allowed to claim. If a story won't sell it, I say so and it costs nothing." },
  { title: "Pick one of five stories", body: "Each is a different quarrel, secret or suspicion with your product inside it. The one you choose becomes a full script." },
  { title: "See it before it's filmed", body: "You get the cast, the voices and a drawn frame for every shot. Change whatever you like here." },
  { title: "Film, cut, hand over", body: "I film it and cut it, you get one round of changes on the edit, then the finished files. About three weeks from your yes." },
];

const plans = [
  {
    kind: "Start here",
    name: "One-minute film",
    price: "€490",
    per: "per film",
    body: "One scene, two people, one twist. The cheapest way to find out whether drama sells your product.",
    list: ["2 openings in two sizes: 4 videos", "Five story ideas, script, cast and voices", "A drawn frame for every shot", "Two ad texts and two headlines", "Full rights"],
  },
  {
    kind: "One film",
    name: "Three-minute film",
    price: "€1,490",
    per: "per film",
    body: "One quarrel, two or three people, and time to care about them before your product turns up.",
    list: ["3 openings in two sizes: 6 videos", "Five story ideas, script, cast and voices", "A drawn frame for every shot", "Three ad texts and three headlines", "Test plan and full rights"],
  },
  {
    kind: "One film",
    name: "Six-minute film",
    price: "€2,490",
    per: "per film",
    body: "Room for a real plot: a suspicion, a wrong turn and a payoff, with your product changing how it ends.",
    list: ["5 openings and a 60-second cut, in two sizes: 12 videos", "Five story ideas, script, a bigger cast, more places", "A drawn frame for every shot", "Five ad texts, five headlines, ten stills", "Test plan, a call two weeks in, full rights"],
    featured: true,
  },
  {
    kind: "Every month",
    name: "Two films a month",
    price: "€3,900",
    per: "a month",
    body: "For accounts that need new stories all the time. Each month is written from what last month's numbers showed.",
    list: ["Two six-minute films with everything in them: 24 videos", "Two new openings for last month's best film", "The same cast can come back, like a series", "A monthly call on the numbers", "€1,080 less than two single films", "Month to month, stop when you like"],
  },
];

const faqs = [
  {
    q: "Do you have results to show?",
    a: "Not yet, and I'd rather say so. The format is new and my first films are being made for my own stores. What I bring is 12 years of buying ads, up to $5M a year, so the film is planned around what makes an ad pay. It is also part of why the price is where it is.",
  },
  {
    q: "Which products does this work for?",
    a: "Products with a person and a feeling behind them: gifts, home, health, beauty, pets, hobbies, food. The more there is to argue, hide or worry about around it, the better the story. If people buy it on price and specifications alone, a short plain ad will do more for you.",
  },
  {
    q: "What happens when one of them works?",
    a: "You don't start again. The story stays and the first seconds change, because the opening decides who keeps watching. When people have seen it too often, the same story gets a new cast. After that it can come back animated or as a text chat. So one good story keeps giving you new ads, and that is what the monthly plan is for.",
  },
  {
    q: "Won't people feel tricked when it turns into an ad?",
    a: "The product has to matter to the plot. It is the clue, the evidence or the thing that ends the quarrel, so when somebody finally says where it came from, the viewer already wants to know. If you can cut the product out and the story still works, the script goes back.",
  },
  {
    q: "Who are the people on screen?",
    a: "Nobody. They are invented for your film, and so are the voices. I don't copy a real person's face or voice, and nobody in the film poses as a real customer of yours. Where a platform or the law asks for an AI label, the film carries one.",
  },
  {
    q: "Where do these ads run?",
    a: "Mostly Facebook and Instagram, and they can go on YouTube too. Each placement has its own limit on length, so I check yours before the script is written, and the six-minute film comes with a 60-second cut for the places that want it short.",
  },
  {
    q: "Can you run the ads as well?",
    a: "Yes. That is separate work, from €1,200 a month. If you have a team or an agency for it, they get the files, the texts and a short note on what to test first.",
  },
  {
    q: "Who owns the film?",
    a: "You do, once it is paid for. Use it wherever you like and for as long as you like.",
  },
];

const toContact = () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

const Section = ({ id, children }: { id: string; children: React.ReactNode }) => {
  const reveal = useReveal<HTMLElement>();
  return (
    <section id={id} ref={reveal.ref} className={`container section ${reveal.className}`}>
      {children}
    </section>
  );
};

const Frame = ({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) => (
  <img
    src={src}
    alt={alt}
    width={560}
    height={996}
    loading={eager ? "eager" : "lazy"}
    className="w-full aspect-[9/16] object-cover rounded-[10px] border border-border"
  />
);

const DramaAds = () => {
  usePageMeta(
    "AI drama ads from €490 | Rihards Zeila",
    "Comedy and drama films of one to six minutes that sell your product, made with AI from script to final cut, with up to five openings to test.",
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="container pt-[128px] md:pt-[168px]">
          <SectionHeader
            page
            kicker="AI drama ads"
            title={
              <>
                A short drama that sells your product.{" "}
                <span className="text-brand-cyan">People stay to see how it ends.</span>
              </>
            }
            lead="One to six minutes of comedy or drama, made with AI and run as an ad. Your product comes in late, when the story needs it. I do all of it, from the first idea to the finished files."
          />
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <button onClick={toContact} className="btn-primary">Tell me what you sell</button>
            <a href="#pricing" className="btn-secondary">See the prices</a>
          </div>

          <ul
            aria-label="Five openings of one film"
            tabIndex={0}
            className="mt-14 flex gap-4 overflow-x-auto snap-x md:grid md:grid-cols-5 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {openings.map((o) => (
              <li key={o.line} className="snap-start shrink-0 basis-[44%] md:basis-auto">
                <Frame src={o.img} alt="" eager />
                <p className="mt-3 text-[15px] leading-snug font-semibold text-white">“{o.line}”</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{o.who}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Five openings of the same film. You run them side by side and keep the one that holds people.
          </p>

          <FactsRow
            className="mt-14"
            facts={[
              ["1 to 6 min", "a whole story in one ad"],
              ["12 videos", "from one six-minute story"],
              ["3 weeks", "from your yes to finished files"],
              ["From €490", "for a finished film"],
            ]}
          />
        </section>

        <Section id="film">
          <SectionHeader
            kicker="One film"
            title="“Helmet Hair”, frame by frame."
            lead="Written for Motor Portraits, one of my own stores, which puts people's own cars and motorcycles on canvas. It runs 1:47 and these are the storyboard frames. Filming is next."
          />
          <Rail label="The story of Helmet Hair" noun="frame" className="mt-14">
            {beats.map((b) => (
              <figure key={b.at}>
                <Frame src={b.img} alt={b.what} />
                <figcaption className="mt-4">
                  <span className="num">
                    {b.at}
                    {b.product && <span className="tag ml-3">The product arrives</span>}
                  </span>
                  <p className="mt-2 text-[15px] leading-relaxed text-foreground">{b.what}</p>
                  {b.line && <p className="mt-1.5 text-[15px] font-semibold text-white">“{b.line}”</p>}
                </figcaption>
              </figure>
            ))}
          </Rail>
          <FactsRow
            className="mt-14"
            facts={[
              ["47", "frames drawn for it"],
              ["116", "voice takes recorded"],
              ["4", "characters cast"],
              ["5", "openings written"],
            ]}
          />
          <p className="mt-5 text-center text-sm text-muted-foreground">
            The work behind a film under two minutes, before a second of it is filmed. Yours gets the same.
          </p>
        </Section>

        <Section id="animated">
          <SectionHeader
            kicker="Animated films"
            title="Or let cartoon characters have the argument."
            lead="A talking dog can accuse people of things an actor can't. Same kind of story, same late product, in whichever look suits your brand."
          />
          <Rail label="Six animated looks" noun="look" className="mt-14">
            {animated.map((a) => (
              <figure key={a.line}>
                <Frame src={a.img} alt={`${a.style}. ${a.what}`} />
                <figcaption className="mt-4">
                  <span className="num">{a.style}</span>
                  <p className="mt-2 text-[15px] font-semibold text-white">“{a.line}”</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{a.what}</p>
                  <p className="mt-1.5 text-[13px] text-muted-foreground">Could sell: {a.sells}</p>
                </figcaption>
              </figure>
            ))}
          </Rail>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            I made these six frames for this page, to show the looks. An animated film costs the same as any other.
          </p>
        </Section>

        <Section id="live">
          <SectionHeader
            kicker="Already running"
            title="This brand's most-shown ad is almost seven minutes long."
            lead="Koriderm sells face cream. 13 of its 20 most-shown live ads run longer than three minutes. The top two are 6:46 and 6:12, and both have been running since October."
          />
          <figure className="mt-14 max-w-[820px] mx-auto">
            <div className="relative h-[240px] flex items-end gap-0.5 sm:gap-1.5 border-b border-brand-edge" aria-hidden="true">
              {live.map(([n, since], i) => (
                <span
                  key={i}
                  title={`No. ${i + 1}: ${n ? mmss(n) : "no video"}, running since ${since}`}
                  className="group flex-1 h-full flex items-end"
                >
                  <span
                    className={`relative w-full rounded-t group-hover:opacity-80 ${n > LONG ? "bg-brand-cyan" : "bg-muted-foreground"}`}
                    style={{ height: `${(n / liveMax) * 100}%` }}
                  >
                    {(i === 0 || n === liveMax) && (
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 text-[13px] text-white tabular-nums">{mmss(n)}</span>
                    )}
                  </span>
                </span>
              ))}
              <span
                className="absolute inset-x-0 border-t border-dashed border-white/70 pointer-events-none"
                style={{ bottom: `${(LONG / liveMax) * 100}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[13px] text-muted-foreground" aria-hidden="true">
              <span>Most shown</span>
              <span>20th</span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-[13px] text-muted-foreground" aria-hidden="true">
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-brand-cyan" />Longer than three minutes</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-muted-foreground" />Shorter</li>
              <li className="flex items-center gap-2"><span className="w-5 border-t border-dashed border-white/70" />Three minutes</li>
            </ul>
            <ol className="sr-only">
              {live.map(([n, since], i) => (
                <li key={i}>{n ? mmss(n) : "No video"}, running since {since}</li>
              ))}
            </ol>
            <figcaption className="mt-6 text-sm leading-relaxed text-muted-foreground">
              Video length of Koriderm's 20 most-shown live ads, read from the{" "}
              <a
                className="text-link"
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&media_type=all&search_type=page&sort_data[mode]=total_impressions&sort_data[direction]=desc&view_all_page_id=964998840030543"
              >
                Meta Ad Library
              </a>{" "}
              on 27 December 2026. One of the 20 has no video. They are not a client of mine, and the library doesn't show
              what an ad earns.
            </figcaption>
          </figure>
        </Section>

        <Section id="why">
          <SectionHeader
            kicker="Why it holds"
            title="The product waits its turn."
            lead="I took apart two ads of this kind, shot by shot. Both open on trouble between two people, keep the product out for more than half the film, and sell openly only in the last half minute."
          />
          <div className="mt-14 max-w-[820px] mx-auto space-y-10">
            {measured.map((m) => {
              const pct = (n: number) => `${(n / m.total) * 100}%`;
              return (
                <div key={m.name}>
                  <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-[15px]">
                    <span className="font-semibold text-white">{m.name}</span>
                    <span className="text-foreground">Product first seen at {m.at}</span>
                  </div>
                  <div className="mt-3 flex gap-0.5 h-7" aria-hidden="true">
                    <span className="bg-brand-edge rounded-l" style={{ width: pct(m.product) }} />
                    <span className="bg-muted-foreground" style={{ width: pct(m.sell - m.product) }} />
                    <span className="bg-brand-cyan rounded-r" style={{ width: pct(m.total - m.sell) }} />
                  </div>
                </div>
              );
            })}
            <ul className="flex flex-wrap gap-x-7 gap-y-2 text-[13px] text-muted-foreground">
              {[
                ["bg-brand-edge", "Story only"],
                ["bg-muted-foreground", "Story with the product in it"],
                ["bg-brand-cyan", "Selling"],
              ].map(([c, label]) => (
                <li key={label} className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-sm ${c}`} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Others found the same. In{" "}
              <a className="text-link" target="_blank" rel="noopener noreferrer" href="https://ghostfeed.ai/blog/realistic-drama-ads-with-ai">
                13 AI drama ads Ghostfeed took apart
              </a>
              , the product never showed up before about a quarter of the way in, and in five of them it came after 60%.
            </p>
          </div>
        </Section>

        <Section id="included">
          <SectionHeader
            kicker="What you get"
            title="One story, twelve videos ready to run."
            lead="This is what lands in your folder with the six-minute film. You send the product. Nobody on your team writes, casts, films or edits anything."
          />
          <div className="mt-14 grid lg:grid-cols-3 gap-7">
            {delivered.map((g) => (
              <div key={g.title} className="panel p-6 lg:p-7">
                <SubHead icon={g.icon} title={g.title} />
                <ul className="mt-6 space-y-4">
                  {g.items.map(([name, detail]) => (
                    <li key={name} className="flex gap-3 border-t border-border pt-4">
                      <Check className="h-4 w-4 mt-1 flex-none text-brand-cyan" strokeWidth={2} aria-hidden="true" />
                      <p className="text-[15px] leading-relaxed text-foreground">
                        <span className="block font-semibold text-white">{name}</span>
                        {detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-[17px] leading-relaxed text-foreground max-w-[640px] mx-auto">
            At published studio rates the film alone comes to{" "}
            <span className="font-semibold text-white">$5,400 to $8,000</span>, and one of those studios adds $400 for a second
            size. Here the whole list is <span className="font-semibold text-white">€2,490</span>.
          </p>
          <div className="mt-8 text-center">
            <a href="#pricing" className="btn-primary">See all prices</a>
          </div>
        </Section>

        <Section id="shapes">
          <SectionHeader
            kicker="Kinds of film"
            title="Nine shapes people already know how to watch."
            lead="Your ad borrows one of them, so it looks like something they would have watched anyway."
          />
          <ul className="mt-14 grid md:grid-cols-2 gap-x-10">
            {shapes.map((s) => (
              <li key={s.title} className="flex gap-4 border-t border-border py-6">
                <IconTile icon={s.icon} />
                <div>
                  <h3 className="text-[17px]">{s.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-foreground">{s.body}</p>
                </div>
              </li>
            ))}
            <li className="border-t border-border py-6 text-[15px] leading-relaxed text-foreground">
              Something else in mind? A reality show, a nature documentary, a job interview gone wrong: if people recognise it
              in two seconds, it can carry an ad.
            </li>
          </ul>
        </Section>

        <Section id="checks">
          <SectionHeader
            kicker="Quality"
            title="Twelve things I check before you see it."
            lead="This is where AI drama usually goes wrong: a nice little film that forgets to sell, or a face that changes halfway through."
          />
          <div className="mt-14 grid lg:grid-cols-2 gap-x-14 gap-y-12">
            {checks.map((c) => (
              <div key={c.title}>
                <SubHead icon={c.icon} title={c.title} />
                <ul className="mt-6">
                  {c.items.map((item) => (
                    <li key={item} className="flex gap-3 border-t border-border py-3.5 text-[15px] leading-relaxed text-foreground">
                      <Check className="h-4 w-4 mt-1 flex-none text-brand-cyan" strokeWidth={2} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="how">
          <SectionHeader kicker="How it works" title="Four steps, about three weeks." />
          <ol className="mt-14 grid lg:grid-cols-4 gap-x-8 gap-y-10">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5 lg:block">
                <span className="icon-tile text-[13px] font-semibold tabular-nums">0{i + 1}</span>
                <div className="lg:mt-6 pt-2 lg:pt-0">
                  <h3 className="text-xl leading-snug mb-2">{s.title}</h3>
                  <p className="text-[15px] leading-relaxed text-foreground">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="pricing">
          <SectionHeader
            kicker="Prices"
            title="Start with one film for €490."
            lead="In December 2026 I checked what AI video studios publish. At their rates one minute comes to between $900 and $3,000, and six minutes to between $5,400 and $8,000. Mine are €490 and €2,490."
          />
          <ul className="mt-14 grid md:grid-cols-2 gap-7">
            {plans.map((p) => (
              <li
                key={p.name}
                className={`panel p-6 lg:p-7 flex flex-col ${p.featured ? "border-t-2 border-t-brand-cyan" : ""}`}
              >
                <span className="num">{p.kind}</span>
                <h3 className="text-xl mt-3">{p.name}</h3>
                <p className="mt-3 text-[15px] text-muted-foreground">
                  <span className="text-[36px] font-extrabold text-white tracking-[-0.03em] mr-2">{p.price}</span>
                  {p.per}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-foreground">{p.body}</p>
                <ul className="mt-5 mb-7 space-y-1.5">
                  {p.list.map((d) => (
                    <li key={d} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                      <Check className="h-4 w-4 mt-[3px] flex-none text-brand-cyan" strokeWidth={2} aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
                <button onClick={toContact} className={`${p.featured ? "btn-primary" : "btn-secondary"} mt-auto w-full`}>
                  Tell me what you sell
                </button>
              </li>
            ))}
          </ul>
          <div id="hooks" className="panel mt-7 p-6 lg:p-7 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="flex-1">
              <span className="num">Add to any film</span>
              <h3 className="text-xl mt-3">Five more openings</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground">
                The first seconds decide who stays. You get five new ones, written, filmed and cut onto your film in both
                sizes: 10 more videos to test. Add them when you order, or later, once you know which film works.
              </p>
            </div>
            <div className="md:w-[220px] flex-none">
              <p className="text-[15px] text-muted-foreground">
                <span className="text-[36px] font-extrabold text-white tracking-[-0.03em] mr-2">€149</span>
                per film
              </p>
              <button onClick={toContact} className="btn-secondary mt-4 w-full">Add five openings</button>
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground max-w-[640px] mx-auto">
            AI generation costs are included. Ad spend is yours. Changes are free until you approve the storyboard, then
            there is one round on the finished cut.
          </p>

          <div className="mt-14 flex flex-col sm:flex-row items-center gap-6 border-y border-border py-8 max-w-[820px] mx-auto text-center sm:text-left">
            <img src={portrait} alt="Rihards Zeila" width={96} height={96} loading="lazy" className="h-24 w-24 flex-none rounded-full border-2 border-brand-cyan object-cover" />
            <p className="text-[15px] leading-relaxed text-foreground">
              <span className="font-semibold text-white">You work with me, Rihards.</span> I have bought ads for 12 years, up to
              $5M a year, and taught it for five years on the Riga Business School MBA. I run my own online stores, so these
              films have to earn their money there too.
            </p>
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
          type="drama-ads"
          intro="A link to the product is enough to start. I reply within two business days."
          placeholder="What do you sell, who buys it, and what do your ads look like today?"
          band={
            <CtaBand
              kicker="Next step"
              title="What do you sell?"
              lead="Send me the link. I'll tell you whether a story would sell it and what I would open on. If a plain short ad would do better, I'll tell you that instead."
            >
              <button onClick={() => document.getElementById("name")?.focus()} className="btn-primary">
                Write to me
              </button>
            </CtaBand>
          }
        />
      </main>
      <Footer />
    </div>
  );
};

export default DramaAds;
