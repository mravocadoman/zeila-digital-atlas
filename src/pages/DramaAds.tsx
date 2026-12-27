import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Clapperboard, FileText, Link2, Megaphone, Package, Pause, Play, Plus, type LucideIcon } from "lucide-react";
import { usePageMeta } from "@/i18n/lang";
import { useReveal } from "@/hooks/use-reveal";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import LoopClip from "@/components/LoopClip";
import { CtaBand, Rail, SectionHeader, SubHead } from "@/components/system";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import portrait from "@/assets/rihards-portrait.webp";
import o1 from "@/assets/drama/o1.webp";
import o2 from "@/assets/drama/o2.webp";
import o3 from "@/assets/drama/o3.webp";
import o4 from "@/assets/drama/o4.webp";
import o5 from "@/assets/drama/o5.webp";
import filmPoster from "@/assets/drama/poster.webp";
import fParcel from "@/assets/drama/f-parcel.webp";
import fWife from "@/assets/drama/f-wife.webp";
import f1989 from "@/assets/drama/f-1989.webp";
import fOffer from "@/assets/drama/f-offer.webp";
import fClue from "@/assets/drama/f-clue.webp";
import board from "@/assets/drama/board.webp";
import viewer from "@/assets/drama/viewer.webp";
import kHidden from "@/assets/drama/k-hidden.webp";
import kDoorbell from "@/assets/drama/k-doorbell.webp";
import kCourt from "@/assets/drama/k-court.webp";
import kFamily from "@/assets/drama/k-family.webp";
import kCrime from "@/assets/drama/k-crime.webp";
import kPhone from "@/assets/drama/k-phone.webp";
import kDrama from "@/assets/drama/k-drama.webp";
import a3dDog from "@/assets/drama/a-3d-dog.webp";
import a3dSnore from "@/assets/drama/a-3d-snore.webp";
import aClay from "@/assets/drama/a-clay.webp";
import aCartoon from "@/assets/drama/a-cartoon.webp";
import aAnime from "@/assets/drama/a-anime.webp";
import aFelt from "@/assets/drama/a-felt.webp";

/*
 * The AI drama ads offer (Rihards, 2026-12-27). Rebuilt the same day as a sales page that opens on a story: why, what the
 * buyer gets out of it, the film itself, proof, then the offer. Pictures carry it: "too much numbered/bulleted text" was
 * his note, so the lists live folded in "Everything in the folder".
 * "Helmet Hair" is the finished film for Motor Portraits (version seven, his yes on 2026-12-27; the clips are in
 * public/video/drama). It has not run as an ad, and the FAQ says so: add numbers only once an ad has produced them.
 * Prices are set under the published rates of AI video studios (December 2026: 1 minute $900 to $3,000, 3 minutes $2,700 to
 * $5,000, 6 minutes $5,400 to $8,000). The preview tags in vite.config.ts repeat the title and description.
 */
const openings = [
  { img: o1, label: "Walt finds his wife's swimsuit" },
  { img: o2, label: "Bev hides behind a car" },
  { img: o3, label: "Walt looks for the owner of the motorcycle" },
  { img: o4, label: "Carla, the producer, with a coffee" },
  { img: o5, label: "Walt's wall of photographs" },
];

/** Moments of the film: a press jumps there. */
const moments: { at: number; img: string; title: string; body: string }[] = [
  { at: 0, img: o1, title: "A question", body: "If the swimsuit is here, where is his wife?" },
  { at: 43, img: fParcel, title: "Your product, as a clue", body: "A parcel comes for her. He opens it to find out who she's seeing." },
  { at: 75, img: fWife, title: "The turn", body: "He came for the other man and got it completely wrong." },
  { at: 91, img: f1989, title: "The part that stings", body: "She asked him for one in 1989. He laughed." },
  { at: 116, img: fOffer, title: "The offer", body: "Seven seconds, once somebody in the story has asked for it." },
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

/** Two ads of this kind and my own, measured shot by shot (2026-12-26 and 27): seconds of story, story with the product in it, plain selling. */
const measured = [
  { name: "A supplement ad, 5:44 long", total: 344, product: 204, sell: 318, at: "3:24" },
  { name: "A hidden-camera ad, 4:08 long", total: 248, product: 132, sell: 223, at: "2:12" },
  { name: "Helmet Hair, 2:02 long", total: 122, product: 46, sell: 116, at: "0:46" },
];

const LONG = 180;
const live: [number, string][] = [
  [406, "23 Oct"], [372, "19 Oct"], [60, "10 Sep"], [273, "10 Sep"], [970, "22 Dec"],
  [220, "16 Dec"], [381, "12 Nov"], [92, "28 Aug"], [25, "10 Dec"], [1238, "20 Dec"],
  [404, "22 Nov"], [404, "13 Oct"], [86, "18 Oct"], [102, "24 Nov"], [970, "22 Dec"],
  [182, "24 Nov"], [37, "3 Nov"], [0, "11 Dec"], [667, "30 Oct"], [363, "23 Nov"],
];
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
const liveMax = Math.max(...live.map(([n]) => n));

/** Kinds of film. The stills were drawn for this page (2026-12-27), except the first, which is from Helmet Hair. */
const kinds: { img?: string; title: string; body: string }[] = [
  { img: kHidden, title: "Hidden camera", body: "A crew follows somebody who suspects something." },
  { img: kDoorbell, title: "Doorbell footage", body: "He's hiding a parcel, and the door is watching." },
  { img: kCourt, title: "Small-claims court", body: "One flat pillow, two versions, a tired judge." },
  { img: kFamily, title: "Family confessionals", body: "Everyone tells the camera something else." },
  { img: kCrime, title: "True crime", body: "A missing slice of cake, taken very seriously." },
  { img: kPhone, title: "Someone who keeps filming", body: "Even after Mum has said put it away." },
  { img: kDrama, title: "Straight drama", body: "Looks, silences and a letter." },
  { title: "Text messages", body: "Two people, one chat, read out loud." },
];

/** Everything handed over with the six-minute film. The counts in `plans` follow from this list. */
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
      ["A still for every shot", "Well over a hundred on a six-minute film. You approve them before I film."],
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

const steps = [
  { title: "You send a link", body: "To the product, with a few photos and what you're not allowed to claim." },
  { title: "You pick a story", body: "I write five. If none of them would sell it, I say so and it costs nothing." },
  { title: "You see every shot", body: "The cast, the voices and a still for each shot, with two rounds of changes before I film." },
  { title: "You get the film", body: "One round of changes on the cut, then every file is yours." },
];

const plans = [
  {
    name: "One minute",
    price: "€290",
    per: "per film",
    videos: 4,
    body: "One scene, two people, one twist. The cheapest way to find out whether a story sells your product.",
    more: "2 openings, each in two sizes.",
    tag: "Start here",
  },
  {
    name: "Three minutes",
    price: "€690",
    per: "per film",
    videos: 6,
    body: "Time to care about two or three people before your product turns up.",
    more: "3 openings, each in two sizes, and a test plan.",
  },
  {
    name: "Six minutes",
    price: "€1,190",
    per: "per film",
    videos: 12,
    body: "Room for a real plot, with a suspicion, a wrong turn and a payoff.",
    more: "5 openings and a 60-second cut, each in two sizes, ten stills, a test plan and a call two weeks in.",
    featured: true,
  },
  {
    name: "Two films a month",
    price: "€1,990",
    per: "a month",
    videos: 24,
    body: "Two six-minute films, written from what last month's numbers showed. The cast can come back, like a series.",
    more: "€390 less than two single films, plus two new openings for last month's best one. Stop any month.",
  },
];

const faqs = [
  {
    q: "Do you have results to show?",
    a: "Not yet, and I'd rather say so. My first film is finished, you can watch it on this page, and it hasn't run as an ad yet. What I bring is 12 years of buying ads, up to $5M a year, so the film is planned around what makes an ad pay. It is also part of why the price is where it is.",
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

/** `band` sets the section on a full-width raised strip, so the page reads as separate parts. */
const Section = ({ id, band = false, children }: { id: string; band?: boolean; children: ReactNode }) => {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <section id={id} className={band ? "mt-[72px] md:mt-[112px] bg-card border-y border-border py-[72px] md:py-[112px]" : "section"}>
      <div ref={reveal.ref} className={`container ${reveal.className}`}>
        {children}
      </div>
    </section>
  );
};

const Frame = ({ src, alt, ratio = "aspect-[9/16]" }: { src: string; alt: string; ratio?: string }) => (
  <img src={src} alt={alt} loading="lazy" className={`w-full ${ratio} object-cover rounded-[10px] border border-border`} />
);

const Phone = ({ children }: { children: ReactNode }) => (
  <div className="w-[230px] md:w-[260px] mx-auto rounded-[30px] border border-brand-outline bg-background p-2.5 [&_video]:rounded-[20px]">{children}</div>
);

/** A grey stand-in for an ordinary ad: name, product picture, discount, button. */
const PlainAd = ({ small = false }: { small?: boolean }) => (
  <div aria-hidden="true" className={small ? "rounded-md border border-border p-1.5" : "rounded-[20px] bg-card p-4 aspect-[9/16] flex flex-col"}>
    {!small && (
      <div className="flex items-center gap-2.5 mb-4">
        <span className="h-8 w-8 rounded-full bg-brand-edge" />
        <span className="text-[12px] leading-tight text-muted-foreground">Some shop<br />Sponsored</span>
      </div>
    )}
    <div className={`relative grid place-items-center bg-brand-edge rounded ${small ? "aspect-[4/5]" : "flex-1"}`}>
      <Package className={small ? "h-4 w-4 text-muted-foreground" : "h-14 w-14 text-muted-foreground"} strokeWidth={1.25} />
      {!small && <span className="absolute top-3 right-3 text-[13px] font-semibold text-foreground">20% off</span>}
    </div>
    {small ? (
      <span className="mt-1.5 block h-1.5 w-2/3 rounded bg-brand-edge" />
    ) : (
      <span className="mt-4 rounded border border-brand-outline py-2 text-center text-[13px] text-muted-foreground">Shop now</span>
    )}
  </div>
);

const Chat = () => (
  <div aria-hidden="true" className="aspect-[4/5] rounded-[10px] border border-border bg-card p-3 sm:p-4 flex flex-col justify-center gap-2 text-[12px] sm:text-[13px] leading-snug">
    <span className="self-start max-w-[85%] rounded-2xl rounded-bl-sm bg-brand-edge px-3 py-2 text-white">Where are you?</span>
    <span className="self-end max-w-[85%] rounded-2xl rounded-br-sm bg-brand-cyan px-3 py-2 text-background">Water aerobics</span>
    <span className="self-start max-w-[85%] rounded-2xl rounded-bl-sm bg-brand-edge px-3 py-2 text-white">Your swimsuit is on the chair.</span>
    <span className="self-end rounded-2xl rounded-br-sm bg-brand-cyan px-3 py-2 text-background tracking-widest">...</span>
  </div>
);

const Tile = ({ title, body, className = "", children }: { title: string; body: ReactNode; className?: string; children: ReactNode }) => (
  <div className={`panel bg-background p-6 md:p-8 flex flex-col ${className}`}>
    <div className="flex-1 flex flex-col justify-center">{children}</div>
    <h3 className="mt-8 text-[22px] leading-tight">{title}</h3>
    <div className="mt-2.5 text-[15px] leading-relaxed text-foreground">{body}</div>
  </div>
);

/** One row of the opening story: words on one side, what she sees on the other. */
const Scene = ({ flip = false, visual, children }: { flip?: boolean; visual: ReactNode; children: ReactNode }) => (
  <div className="grid md:grid-cols-2 items-center gap-10 md:gap-16">
    <div className={`space-y-5 text-[18px] md:text-[21px] leading-[1.6] text-foreground ${flip ? "md:order-2" : ""}`}>{children}</div>
    <div className={flip ? "md:order-1" : ""}>{visual}</div>
  </div>
);

/** The film with its five moments. The file loads only when somebody presses play. */
const Film = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const jump = (at: number) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = at;
    v.play().catch(() => {});
    if (window.innerWidth < 768) v.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <div className="mt-14 grid md:grid-cols-[340px_1fr] items-center gap-10 md:gap-16 max-w-[900px] mx-auto">
      <video
        ref={ref}
        src="/video/drama/helmet-hair.mp4"
        poster={filmPoster}
        aria-label="Helmet Hair, the whole film, with captions"
        width={720}
        height={1280}
        controls
        playsInline
        preload="none"
        className="block w-full max-w-[340px] mx-auto aspect-[9/16] rounded-[14px] border border-brand-edge bg-card"
      />
      <ul className="space-y-2">
        {moments.map((m) => (
          <li key={m.at}>
            <button type="button" onClick={() => jump(m.at)} className="group w-full flex items-center gap-5 rounded-[10px] p-2.5 text-left hover:bg-card transition-colors">
              <img src={m.img} alt="" loading="lazy" className="h-[84px] w-[60px] flex-none object-cover rounded-md border border-border" />
              <span className="flex-1">
                <span className="block text-[17px] font-bold text-white">{m.title}</span>
                <span className="block mt-1 text-[15px] leading-snug text-foreground">{m.body}</span>
              </span>
              <span className="flex items-center gap-1.5 text-[13px] tabular-nums text-brand-cyan">
                <Play className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                <span className="sr-only">Play from </span>
                {mmss(m.at)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** What is checked, pinned to a still. `x`, `y`: the spot on the picture; the words sit at the same height. */
const pins: { side: "left" | "right"; x: string; y: string; title: string; body: string }[] = [
  { side: "left", x: "44%", y: "21%", title: "The face", body: "The same man from the first shot to the last, who blinks and looks away like one." },
  { side: "left", x: "28%", y: "54%", title: "The hands", body: "He holds things the way you'd hold them when nobody is looking." },
  { side: "right", x: "87%", y: "16%", title: "The sound", body: "On a porch he sounds like he's on a porch. Studio voices give it away." },
  { side: "right", x: "62%", y: "50%", title: "The product", body: "It has a job in the plot. If the story works without it, I write another one." },
];

const Pin = ({ p }: { p: (typeof pins)[number] }) => (
  <div>
    <h3 className="text-[19px]">{p.title}</h3>
    <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{p.body}</p>
  </div>
);

const DramaAds = () => {
  const [paused, setPaused] = useState(false);
  usePageMeta(
    "AI drama ads from €290 | Rihards Zeila",
    "I write, cast and film a short comedy or drama with AI, and your product turns up when the story needs it. One to six minutes, done for you.",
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
                People skip your ad. <span className="text-brand-cyan">They'd stay for a good story.</span>
              </>
            }
            lead="So I put your product inside one. I write, cast and film a short comedy or drama with AI, and your product turns up at the moment the story needs it."
          />
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <a href="#film" className="btn-primary">Watch the film</a>
            <a href="#pricing" className="btn-secondary">From €290</a>
          </div>

          <ul
            aria-label="Five openings of one film"
            tabIndex={0}
            className="mt-14 flex gap-4 overflow-x-auto snap-x md:grid md:grid-cols-5 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {openings.map((o, i) => (
              <li key={o.label} className="snap-start shrink-0 basis-[52%] md:basis-auto">
                <LoopClip src={`/video/drama/opening-${i + 1}.mp4`} poster={o.img} label={o.label} paused={paused} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span>One film, five ways to begin it.</span>
            <button type="button" onClick={() => setPaused(!paused)} className="inline-flex items-center gap-1.5 hover:text-white">
              {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
              {paused ? "Play the clips" : "Pause the clips"}
            </button>
          </div>
        </section>

        <Section id="why" band>
          <SectionHeader kicker="Why a story" title="It's ten at night and she's on her phone." />
          <div className="mt-16 space-y-20 md:space-y-24">
            <Scene visual={<Phone><PlainAd /></Phone>}>
              <p>
                She's on the sofa with the TV on, and nobody is watching the TV. She would love what you sell. Then your ad comes
                up, with a nice photo, a discount and a button.
              </p>
              <p className="font-semibold text-white text-balance">She knows it's an ad before she has read a word, and she's gone.</p>
            </Scene>
            <Scene
              flip
              visual={
                <Phone>
                  <LoopClip src="/video/drama/opening-1.mp4" poster={o1} label="The opening of Helmet Hair" paused={paused} />
                </Phone>
              }
            >
              <p>
                The next video is an old man in the back of a van. His wife told him she was at water aerobics, and he's holding
                her swimsuit.
              </p>
              <p className="font-semibold text-white text-balance">Now she has to know where his wife is.</p>
            </Scene>
            <Scene visual={<Frame src={viewer} alt="A woman on a sofa at night, caught up in something on her phone" ratio="aspect-[4/5]" />}>
              <p>
                She's still there when a parcel turns up on the porch, when he marches into a riding school to find the other man,
                and when the rider takes off the helmet.
              </p>
              <p>
                Along the way she has had a good look at a painting of a motorcycle, because it was the only clue he had. So when
                somebody finally asks who made it, she wants to know too.
              </p>
            </Scene>
          </div>
          <p className="mt-20 md:mt-24 text-center text-[34px] md:text-[52px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
            That answer is <span className="text-brand-cyan whitespace-nowrap">the ad.</span>
          </p>
        </Section>

        <Section id="film">
          <SectionHeader
            kicker="The film"
            title="Here's what she was watching."
            lead="“Helmet Hair” is two minutes long and sells Motor Portraits, one of my own stores, which puts people's cars and motorcycles on canvas. Nobody in it exists. Turn the sound on."
          />
          <Film />
        </Section>

        <Section id="outcomes" band>
          <SectionHeader kicker="What you get out of it" title="What a story does for what you sell." />
          <div className="mt-14 grid md:grid-cols-5 gap-7">
            <Tile
              className="md:col-span-3"
              title="They know what it's for before you sell it."
              body={
                <>
                  I timed two ads of this kind, and mine. The product arrives once people care how it ends, and the open selling
                  fits in the last half minute.{" "}
                  <a className="text-link" target="_blank" rel="noopener noreferrer" href="https://ghostfeed.ai/blog/realistic-drama-ads-with-ai">
                    Ghostfeed took apart 13 more
                  </a>{" "}
                  and found the same late arrival.
                </>
              }
            >
              <div className="space-y-5">
                {measured.map((m) => {
                  const pct = (n: number) => `${(n / m.total) * 100}%`;
                  return (
                    <div key={m.name}>
                      <div className="flex flex-wrap justify-between gap-x-4 text-[13px]">
                        <span className="text-white">{m.name}</span>
                        <span className="text-muted-foreground">Product at {m.at}</span>
                      </div>
                      <div className="mt-2 flex gap-0.5 h-5" aria-hidden="true">
                        <span className="bg-brand-edge rounded-l" style={{ width: pct(m.product) }} />
                        <span className="bg-muted-foreground" style={{ width: pct(m.sell - m.product) }} />
                        <span className="bg-brand-cyan rounded-r" style={{ width: pct(m.total - m.sell) }} />
                      </div>
                    </div>
                  );
                })}
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted-foreground">
                  {[
                    ["bg-brand-edge", "Story"],
                    ["bg-muted-foreground", "Story with the product in it"],
                    ["bg-brand-cyan", "Selling"],
                  ].map(([c, label]) => (
                    <li key={label} className="flex items-center gap-2">
                      <span className={`h-3 w-3 rounded-sm ${c}`} aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </Tile>
            <Tile
              className="md:col-span-2"
              title="You're the odd one out in the feed."
              body="Everyone around you has a product photo and a discount. You have a man holding up a swimsuit."
            >
              <div className="grid grid-cols-3 gap-2 max-w-[250px] w-full mx-auto">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
                  i === 4 ? (
                    <img key={i} src={o1} alt="" loading="lazy" className="h-full w-full object-cover rounded-md ring-2 ring-brand-cyan" />
                  ) : (
                    <PlainAd key={i} small />
                  ),
                )}
              </div>
            </Tile>
            <Tile
              className="md:col-span-2"
              title="All you say is yes or no."
              body="Send a link to the product. I write it, cast it, film it and cut it, and you see every shot as a still before I film."
            >
              <div className="w-full" aria-hidden="true">
                <div className="flex items-center gap-2.5 rounded-full border border-brand-outline px-4 py-2.5 text-[13px] text-foreground">
                  <Link2 className="h-4 w-4 flex-none text-brand-cyan" strokeWidth={1.5} />
                  yourshop.com/the-product
                </div>
                <span className="block h-6 w-px bg-brand-outline mx-auto" />
                <img src={board} alt="" loading="lazy" className="w-full rounded-md border border-border" />
              </div>
            </Tile>
            <Tile
              className="md:col-span-3"
              title="One film keeps giving you new ads."
              body="The first seconds decide who stays, so every film comes with more than one beginning. When people have seen it too often, the same story comes back with a new cast, or as a cartoon."
            >
              <div className="w-full flex items-center gap-2 sm:gap-3" aria-hidden="true">
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 flex-1">
                  {openings.map((o) => (
                    <img key={o.label} src={o.img} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded-md border border-brand-cyan" />
                  ))}
                </div>
                <Plus className="h-5 w-5 flex-none text-muted-foreground" />
                <div className="relative w-[26%]">
                  <img src={f1989} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded-md border border-border" />
                  <span className="absolute inset-x-0 bottom-2 text-center text-[12px] font-semibold text-white [text-shadow:0_1px_3px_#000]">The film</span>
                </div>
              </div>
            </Tile>
          </div>
        </Section>

        <Section id="live">
          <SectionHeader
            kicker="Already running"
            title="A face cream's most-shown ad is almost seven minutes long."
            lead="Koriderm keeps paying for long ones: 13 of its 20 most-shown live ads run longer than three minutes, and the top two have been running since October."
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

        <Section id="kinds" band>
          <SectionHeader
            kicker="Kinds of film"
            title="Eight things people already watch for fun."
            lead="Your ad borrows one of them. If you have something else in mind, a nature documentary or a job interview gone wrong, that works too."
          />
          <ul className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {kinds.map((k) => (
              <li key={k.title}>
                {k.img ? <Frame src={k.img} alt="" ratio="aspect-[4/5]" /> : <Chat />}
                <h3 className="mt-4 text-[16px] sm:text-[17px] leading-snug">{k.title}</h3>
                <p className="mt-1 text-[14px] sm:text-[15px] leading-snug text-foreground">{k.body}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="animated">
          <SectionHeader
            kicker="Animated films"
            title="Or let cartoon characters have the argument."
            lead="A dog can accuse people of things an actor can't. Same kind of story, in whichever look suits your brand, at the same price."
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
          <p className="mt-8 text-center text-sm text-muted-foreground">I made these six frames for this page, to show the looks.</p>
        </Section>

        <Section id="included" band>
          <SectionHeader
            kicker="In your folder"
            title="One story, twelve videos ready to run."
            lead="This is the six-minute film. Five beginnings and a 60-second cut, each in the two sizes Facebook and Instagram want."
          />
          <div className="mt-14 max-w-[860px] mx-auto" aria-hidden="true">
            {[
              ["aspect-[9/16]", "Reels and Stories"],
              ["aspect-[4/5]", "The feed"],
            ].map(([ratio, label], row) => (
              <div key={label} className={row ? "mt-6" : ""}>
                <div className="grid grid-cols-6 gap-1.5 sm:gap-3">
                  {[...openings.map((o) => o.img), f1989].map((img, i) => (
                    <div key={i} className="relative">
                      <img src={img} alt="" loading="lazy" className={`w-full ${ratio} object-cover rounded-md border border-border`} />
                      {i === 5 && <span className="absolute top-1 right-1 sm:top-2 sm:right-2 rounded-sm bg-brand-cyan px-1 sm:px-1.5 text-[10px] sm:text-[12px] font-semibold text-background">60 s</span>}
                    </div>
                  ))}
                </div>
                <p className="mt-2.5 text-[13px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 grid md:grid-cols-2 gap-x-14 gap-y-6 max-w-[860px] mx-auto text-[17px] leading-relaxed text-foreground">
            <p>
              You also get what it takes to run them: ad texts and headlines, ten stills for image ads, and a plan for what to test
              first, on what budget, and when to switch an ad off. Two weeks in we look at your numbers together.
            </p>
            <p>
              At published studio rates the film alone comes to{" "}
              <span className="font-semibold text-white">$5,400 to $8,000</span>. Here all of it is{" "}
              <span className="font-semibold text-white">€1,190</span>, and every file is yours, on any channel, for good.
            </p>
          </div>
          <details className="group mt-12 max-w-[860px] mx-auto border-y border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold text-white hover:text-brand-cyan [&::-webkit-details-marker]:hidden">
              Everything in the folder, item by item
              <Plus className="h-5 w-5 flex-none text-brand-cyan transition-transform group-open:rotate-45" aria-hidden="true" />
            </summary>
            <div className="pb-8 space-y-10">
              {delivered.map((g) => (
                <div key={g.title}>
                  <SubHead icon={g.icon} title={g.title} />
                  <dl className="mt-4 grid sm:grid-cols-2 gap-x-10 gap-y-4">
                    {g.items.map(([name, detail]) => (
                      <div key={name}>
                        <dt className="text-[15px] font-semibold text-white">{name}</dt>
                        <dd className="text-[15px] leading-relaxed text-foreground">{detail}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </details>
        </Section>

        <Section id="checks">
          <SectionHeader
            kicker="Quality"
            title="Where AI films give themselves away."
            lead="“Helmet Hair” took seven versions. These are the things I film again until they're right."
          />
          <div className="mt-14 grid md:grid-cols-[1fr_320px_1fr] items-center gap-10">
            <div className="hidden md:block relative self-stretch text-right">
              {pins.filter((p) => p.side === "left").map((p) => (
                <div key={p.title} className="absolute inset-x-0 -mt-2.5" style={{ top: p.y }}><Pin p={p} /></div>
              ))}
            </div>
            <div className="relative max-w-[320px] mx-auto w-full">
              <Frame src={fClue} alt="Walt on his porch, holding the painting of a motorcycle" />
              {pins.map((p) => (
                <span
                  key={p.title}
                  aria-hidden="true"
                  className={`absolute flex items-center ${p.side === "right" ? "flex-row" : "flex-row-reverse"}`}
                  style={p.side === "left" ? { right: `calc(100% - ${p.x})`, top: p.y, left: -28 } : { left: p.x, top: p.y, right: -28 }}
                >
                  <span className="h-3 w-3 flex-none rounded-full bg-brand-cyan ring-4 ring-background/60" />
                  <span className="hidden md:block h-px flex-1 bg-brand-cyan" />
                </span>
              ))}
            </div>
            <div className="hidden md:block relative self-stretch">
              {pins.filter((p) => p.side === "right").map((p) => (
                <div key={p.title} className="absolute inset-x-0 -mt-2.5" style={{ top: p.y }}><Pin p={p} /></div>
              ))}
            </div>
            <div className="md:hidden grid gap-6">{pins.map((p) => <Pin key={p.title} p={p} />)}</div>
          </div>
        </Section>

        <Section id="how">
          <SectionHeader kicker="How it works" title="About three weeks, and most of it is my work." />
          <ol className="relative mt-16 grid md:grid-cols-4 gap-x-8 gap-y-9">
            <span aria-hidden="true" className="absolute bg-brand-edge left-[5px] top-2 bottom-8 w-px md:left-0 md:right-0 md:top-[5px] md:bottom-auto md:w-auto md:h-px" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative pl-8 md:pl-0 md:pt-8">
                <span aria-hidden="true" className={`absolute left-0 top-1.5 md:top-0 h-[11px] w-[11px] rounded-full border-2 border-brand-cyan ${i === steps.length - 1 ? "bg-brand-cyan" : "bg-background"}`} />
                <h3 className="text-[19px]">{s.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="pricing" band>
          <SectionHeader
            kicker="Prices"
            title="Start with one film for €290."
            lead="AI video studios publish $900 to $3,000 for one minute. Every film here comes with five story ideas, the script, the cast and their voices, a still for every shot, ad texts and full rights."
          />
          <ul className="mt-14 grid md:grid-cols-2 gap-7">
            {plans.map((p) => (
              <li key={p.name} className={`panel bg-background p-6 lg:p-8 flex flex-col ${p.featured ? "border-t-2 border-t-brand-cyan" : ""}`}>
                <h3 className="text-xl">
                  {p.name}
                  {p.tag && <span className="tag ml-3 -mt-1">{p.tag}</span>}
                </h3>
                <p className="mt-4 text-[15px] text-muted-foreground">
                  <span className="text-[44px] font-extrabold text-white tracking-[-0.03em] mr-2">{p.price}</span>
                  {p.per}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-foreground">{p.body}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="flex-none text-[15px] font-semibold text-white">{p.videos} videos</span>
                  <span className="flex gap-[3px]" aria-hidden="true">
                    {Array.from({ length: p.videos }, (_, i) => (
                      <span key={i} className={`rounded-[2px] bg-brand-cyan w-[7px] ${i % 2 ? "h-[9px]" : "h-[13px]"}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-3 mb-8 text-[14px] leading-relaxed text-muted-foreground">{p.more}</p>
                <button onClick={toContact} className={`${p.featured ? "btn-primary" : "btn-secondary"} mt-auto w-full`}>
                  Tell me what you sell
                </button>
              </li>
            ))}
          </ul>
          <div id="hooks" className="panel bg-background mt-7 p-6 lg:p-7 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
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
            AI generation costs are included. Ad spend is yours. You get two rounds of changes on
            the script and stills before I film, and one on the finished cut.
          </p>
        </Section>

        <Section id="me">
          <div className="grid md:grid-cols-[220px_1fr] items-center gap-10 md:gap-14 max-w-[860px] mx-auto">
            <img src={portrait} alt="Rihards Zeila" width={220} height={220} loading="lazy" className="h-[180px] w-[180px] md:h-[220px] md:w-[220px] mx-auto rounded-full border-[3px] border-brand-cyan object-cover" />
            <div>
              <h2 className="text-[28px] md:text-[36px] leading-[1.12] text-center md:text-left">You work with me, and I pay for ads too.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-foreground">
                I'm Rihards. I've bought ads for 12 years, up to $5M a year, and taught it for five years on the Riga Business
                School MBA. I also run my own online stores, and their ads come out of my own pocket. That's why I started making
                these, and why the first one sells something of mine.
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
