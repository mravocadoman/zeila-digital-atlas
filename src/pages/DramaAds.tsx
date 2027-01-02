import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BadgeCheck, Check, FileText, Link2, Megaphone, MessageSquare, Mic, Music, Package, Play, Plus, RefreshCw, Smartphone, Users, type LucideIcon } from "lucide-react";
import { usePageMeta } from "@/i18n/lang";
import { useReveal } from "@/hooks/use-reveal";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import LoopClip from "@/components/LoopClip";
import { IconTile, SectionHeader } from "@/components/system";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import portrait from "@/assets/rihards-portrait.webp";
import o1 from "@/assets/drama/o1.webp";
import o2 from "@/assets/drama/o2.webp";
import o3 from "@/assets/drama/o3.webp";
import o4 from "@/assets/drama/o4.webp";
import o5 from "@/assets/drama/o5.webp";
import filmPoster from "@/assets/drama/poster.webp";
import pillowsPoster from "@/assets/drama/poster-pillows.webp";
import truckPoster from "@/assets/drama/poster-truck.webp";
import motherPoster from "@/assets/drama/poster-mother.webp";
import fParcel from "@/assets/drama/f-parcel.webp";
import fWife from "@/assets/drama/f-wife.webp";
import f1989 from "@/assets/drama/f-1989.webp";
import fOffer from "@/assets/drama/f-offer.webp";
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
 * The AI drama ads offer (Rihards, 2026-12-27). A sales page that reads as a story, and since 27 December in the order that
 * landing page tests favour (he asked for "something that is proven to convert"): the film, the price and the one button on the
 * first screen, no site menu, one action all the way down, prices halfway, a three-field form. Before that it was 26 phone
 * screens long with the prices on the 18th. Pictures carry it.
 * "Helmet Hair" is the finished film for Motor Portraits (version seven; the files are in public/video/drama). It has not run
 * as an ad. The page neither claims results nor says that there are none (he took that off on 27 December: "don't say this on a
 * sales page"): add numbers only once an ad has produced them.
 * "For Pillows" (added 29 December, his pick of the versions: piano and violin) is the ad for this very page. The words beside it
 * don't give the ending away. "The proposal truck" (his pick, 30 December) is a 23-second canvas ad for Motor Portraits.
 * "Next to Your Mother" (2 January 2027, his word: "put in our drama ads portfolio") is the 91-second cartoon for Fitosauna.
 * Every plan has a launch price and a regular one (his wish, 27 December: the lower prices as a temporary discount). The page
 * says they are for the first clients. They end once the first films have run as ads (not said on the page). No countdown and no "was": the regular price is what
 * comes after. When it ends, put `regular` into `price`. The preview tags in vite.config.ts repeat the lowest price.
 */
const openings = [
  { img: o1, label: "Walt finds his wife's swimsuit" },
  { img: o2, label: "Bev hides behind a car" },
  { img: o3, label: "Walt looks for the owner of the motorcycle" },
  { img: o4, label: "Carla, the producer, with a coffee" },
  { img: o5, label: "Walt's wall of photographs" },
];

/** The other films, under the first one. To add one: the mp4 (720p) in public/video/drama, its first good frame as the poster, a row here. */
const films = [
  {
    id: "next-to-your-mother",
    src: "/video/drama/next-to-your-mother.mp4",
    poster: motherPoster,
    label: "Next to Your Mother, the whole film for Fitosauna, with captions",
    cta: "Watch it, 91 seconds",
    title: "He did it next to her mother.",
    body: "He confesses in the car, in traffic, with her mother on the back seat. It gets worse before she finds out what he means.",
    last: "A cartoon for Fitosauna, told in 91 seconds.",
  },
  {
    id: "for-pillows",
    src: "/video/drama/for-pillows.mp4?v=2",
    poster: pillowsPoster,
    label: "For Pillows, the whole film, with captions",
    cta: "Watch it, 84 seconds",
    title: "He mortgaged the house for pillows.",
    body: "His ads ate the money, his wife has packed a suitcase, and what the film is selling only comes out at the end.",
    last: "Stay for the last line. It's about you.",
  },
  {
    id: "proposal-truck",
    src: "/video/drama/proposal-truck.mp4",
    poster: truckPoster,
    label: "The proposal truck, a short canvas ad for Motor Portraits",
    cta: "Watch it, 23 seconds",
    title: "He proposed in this truck.",
    body: "His daughter knows the story, so she had the truck painted for him. She doesn't know what her mom said first.",
    last: "A canvas ad for Motor Portraits, told in 23 seconds.",
  },
];

/** Moments of the film, under the player: a press jumps there. */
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

/** In every film. The first three things (stories, stills, openings) are the picture tiles above this list. */
const included: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: FileText, title: "A full script", body: "Read by a second AI that knows nothing about it, then rewritten wherever it got lost." },
  { icon: Users, title: "A cast of your own", body: "Invented people who look like your buyers. They can come back in the next film." },
  { icon: Mic, title: "A voice for each of them", body: "Several takes of every line, so the joke lands." },
  { icon: Music, title: "Music and sound effects", body: "Music where the story turns and the effects you'd expect to hear, all cleared for use in ads." },
  { icon: Smartphone, title: "Two sizes of everything", body: "Upright for Reels and Stories, 4:5 for the feed. One of the studios above charges about €370 for a second size." },
  { icon: Megaphone, title: "Ad texts and headlines", body: "Each one sells from a different angle, ready to paste into Meta." },
  { icon: MessageSquare, title: "Three rounds of changes", body: "Two on the script and stills before I film, one on the finished cut." },
  { icon: RefreshCw, title: "Faulty shots made again", body: "When a hand or a face goes wrong, I film it again at my cost." },
  { icon: BadgeCheck, title: "Full rights", body: "Every file is yours, on any channel, with no end date." },
];

/** What the bigger plans add. The counts in `plans` follow from this. */
const extras: { name: string; items: string[] }[] = [
  { name: "Three minutes adds", items: ["A third opening", "A plan for what to test first, on what budget, and when to switch an ad off"] },
  { name: "Six minutes also adds", items: ["Two more openings, five in all", "A 60-second cut of the same story", "Ten stills to run as image ads", "Every video with and without captions", "A call two weeks in, on your numbers"] },
  { name: "Every month also adds", items: ["Two new openings for last month's best film", "The same cast again, like a series", "Stories written from what your numbers showed"] },
];

/**
 * What the same length costs at two AI video studios that publish their prices, in euros. Read on their own pages on 27 December
 * 2026: The Scene Makers, about $900 a finished minute; Gisteo, $3,000 for the first minute and $500 for every 30 seconds more.
 * Turned into euros at the ECB rate of 24 December (1 EUR = 1.0695 USD) and rounded to ten. Change the date, the rate and the
 * numbers together, here and in `plans`.
 */
const compare = [
  { length: "One minute", low: 840, high: 2800, mine: 345 },
  { length: "Three minutes", low: 2520, high: 4680, mine: 690 },
  { length: "Six minutes", low: 5050, high: 7480, mine: 1190 },
];
const euro = (n: number) => `€${n.toLocaleString("en-US")}`;

const steps = [
  { title: "You send a link", body: "To the product, with a few photos and what you're not allowed to claim." },
  { title: "You pick a story", body: "I write five for your product, and you choose the one I film." },
  { title: "You see every shot", body: "The cast, the voices and a still for each shot, with two rounds of changes before I film." },
  { title: "You get the film", body: "One round of changes on the cut, then every file is yours." },
];

const plans = [
  {
    name: "One minute",
    price: "€345",
    regular: "€690",
    studios: "€840 to €2,800",
    per: "per film",
    videos: 4,
    body: "One scene, two people, one twist. The cheapest way to find out whether a story sells your product.",
    more: "2 openings, each in two sizes.",
    tag: "Start here",
  },
  {
    name: "Three minutes",
    price: "€690",
    regular: "€1,490",
    studios: "€2,520 to €4,680",
    per: "per film",
    videos: 6,
    body: "Time to care about two or three people before your product turns up.",
    more: "3 openings, each in two sizes, and a test plan.",
  },
  {
    name: "Six minutes",
    price: "€1,190",
    regular: "€2,490",
    studios: "€5,050 to €7,480",
    per: "per film",
    videos: 12,
    body: "Room for a real plot, with a suspicion, a wrong turn and a payoff.",
    more: "5 openings and a 60-second cut, each in two sizes, ten stills, a test plan and a call two weeks in.",
  },
  {
    name: "Two films a month",
    price: "€1,990",
    regular: "€3,900",
    per: "a month",
    videos: 24,
    body: "Two six-minute films, written from what last month's numbers showed. The cast can come back, like a series.",
    more: "€390 less than two single films, plus two new openings for last month's best one. Stop any month.",
  },
];

const faqs = [
  {
    q: "Why is it so much cheaper than a studio?",
    a: "I'm one person working with AI tools, so you aren't paying for a team. The prices are also launch prices, about half of the regular ones, while I take on the first clients.",
  },
  {
    q: "Won't it look like AI?",
    a: "Watch the films with the sound on and see for yourself. The first one took seven versions. I film a shot again when a face changes between shots, when hands hold something the way nobody would, or when a voice on a porch sounds like a studio. I pay for those repeats.",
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

/** The one action on the page: every button says and does this. */
const Cta = ({ className = "btn-primary" }: { className?: string }) => (
  <a href="#contact" className={className}>Send me your link</a>
);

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
  <div className="w-[190px] md:w-[230px] rounded-[28px] border border-brand-outline bg-background p-2 [&_video]:rounded-[20px]">{children}</div>
);

/** A grey stand-in for an ordinary ad: name, product picture, discount, button. */
const PlainAd = () => (
  <div aria-hidden="true" className="rounded-[20px] bg-card p-3.5 aspect-[9/16] flex flex-col">
    <div className="flex items-center gap-2.5 mb-3">
      <span className="h-7 w-7 rounded-full bg-brand-edge" />
      <span className="text-[11px] leading-tight text-muted-foreground">Some shop<br />Sponsored</span>
    </div>
    <div className="relative flex-1 grid place-items-center bg-brand-edge rounded">
      <Package className="h-12 w-12 text-muted-foreground" strokeWidth={1.25} />
      <span className="absolute top-2.5 right-2.5 text-[12px] font-semibold text-foreground">20% off</span>
    </div>
    <span className="mt-3 rounded border border-brand-outline py-1.5 text-center text-[12px] text-muted-foreground">Shop now</span>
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
  <div className={`panel p-6 md:p-8 flex flex-col ${className}`}>
    <div className="flex-1 flex flex-col justify-center">{children}</div>
    <h3 className="mt-8 text-[22px] leading-tight">{title}</h3>
    <div className="mt-2.5 text-[15px] leading-relaxed text-foreground">{body}</div>
  </div>
);

/** One picture of the opening story with its words. */
const Scene = ({ visual, children }: { visual: ReactNode; children: ReactNode }) => (
  <div>
    <div className="flex justify-center md:h-[410px] md:items-center">{visual}</div>
    <div className="mt-6 space-y-3 text-[17px] leading-[1.6] text-foreground max-w-[400px] mx-auto">{children}</div>
  </div>
);

/** A row of pictures: it scrolls sideways on phones, so eight of them don't cost eight screens. */
const Row = ({ label, cols, basis = "[&>li]:basis-[58%]", children }: { label: string; cols: string; basis?: string; children: ReactNode }) => (
  <ul
    aria-label={label}
    tabIndex={0}
    className={`flex gap-4 overflow-x-auto snap-x sm:gap-6 md:grid md:overflow-visible ${cols} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>li]:snap-start [&>li]:shrink-0 ${basis}`}
  >
    {children}
  </ul>
);

/** A film with its own play button. The file loads on play, and starting one film pauses the other. */
const Film = ({ src, poster, label, cta, videoRef }: { src: string; poster: string; label: string; cta: string; videoRef?: RefObject<HTMLVideoElement> }) => {
  const own = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? own;
  const [started, setStarted] = useState(false);
  const onPlay = () => {
    setStarted(true);
    document.querySelectorAll<HTMLVideoElement>("video[data-film]").forEach((v) => v !== ref.current && v.pause());
  };
  return (
    <div className="relative w-full max-w-[300px] md:max-w-none mx-auto">
      <video
        ref={ref}
        data-film
        src={src}
        poster={poster}
        aria-label={label}
        width={720}
        height={1280}
        controls={started}
        onPlay={onPlay}
        playsInline
        preload="none"
        className="block w-full aspect-[9/16] rounded-[14px] border border-brand-edge bg-card"
      />
      {!started && (
        <button type="button" onClick={() => ref.current?.play().catch(() => {})} className="group absolute inset-0 flex flex-col items-center justify-end pb-10 rounded-[14px]">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-background transition-transform group-hover:scale-105">
            <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" aria-hidden="true" />
          </span>
          <span className="mt-3 text-[14px] font-semibold text-white [text-shadow:0_1px_4px_#000]">{cta}</span>
        </button>
      )}
    </div>
  );
};

/** First screen: the promise, the button, the price and the film itself, then its five moments. The file loads on play. */
const Hero = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const play = (at: number) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = at;
    v.play().catch(() => {});
    v.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  return (
    <section id="film" className="container pt-[104px] md:pt-[120px]">
      <div className="grid md:grid-cols-[1fr_320px] items-center gap-10 md:gap-16">
        <div className="text-center md:text-left">
          <p className="text-[13px] font-light uppercase tracking-[.5em] text-[#b4b4c0]">AI drama ads</p>
          <h1 className="mt-5 text-[38px] md:text-[56px] leading-[1.06] text-balance">
            People skip your ad. <span className="text-brand-cyan">They'd stay for a good story.</span>
          </h1>
          <p className="mt-6 text-[17px] md:text-[19px] leading-relaxed text-foreground">
            So I put your product inside one. I write, cast and film a short comedy or drama with AI, and your product turns up
            at the moment the story needs it.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-3">
            <Cta />
            <a href="#pricing" className="more">From €345 a film</a>
          </div>
          <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground text-balance max-w-[460px] mx-auto md:mx-0">
            I write you five stories, you pick one, and the film is ready in under a week. At two AI video studios that publish their prices,
            one minute comes to <span className="text-white">€840 to €2,800</span>.
          </p>
        </div>
        <Film videoRef={ref} src="/video/drama/helmet-hair.mp4" poster={filmPoster} label="Helmet Hair, the whole film, with captions" cta="Watch it, 2 minutes, sound on" />
      </div>
      <p className="mt-14 md:mt-16 mb-6 text-[15px] text-foreground">
        This one sells canvas prints for Motor Portraits, one of my own stores. Press a moment to see how.
      </p>
      <Row label="Five moments of the film" cols="md:grid-cols-5">
        {moments.map((m) => (
          <li key={m.at}>
            <button type="button" onClick={() => play(m.at)} className="group block w-full text-left">
              <span className="relative block">
                <img src={m.img} alt="" className="w-full aspect-[4/5] object-cover rounded-[10px] border border-border group-hover:border-white transition-colors" />
                <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-sm bg-background/90 px-2 py-1 text-[12px] tabular-nums text-brand-cyan">
                  <Play className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true" />
                  <span className="sr-only">Play from </span>
                  {mmss(m.at)}
                </span>
              </span>
              <span className="mt-3 block text-[16px] font-bold leading-snug text-white">{m.title}</span>
              <span className="mt-1 block text-[14px] leading-snug text-foreground">{m.body}</span>
            </button>
          </li>
        ))}
      </Row>
    </section>
  );
};

const DramaAds = () => {
  usePageMeta(
    "AI drama ads from €345 | Rihards Zeila",
    "I write, cast and film a short comedy or drama with AI, and your product turns up when the story needs it. One to six minutes, done for you.",
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <Hero />

        <Section id="more-films">
          <SectionHeader kicker="More films" title="A confession, a marriage on the edge, and a proposal." />
          <div className="mt-12 md:mt-14">
            <Row label="More films" cols="md:grid-cols-3 md:gap-10" basis="[&>li]:basis-[82%]">
              {films.map((f) => (
                <li key={f.id} id={f.id}>
                  <Film src={f.src} poster={f.poster} label={f.label} cta={f.cta} />
                  <div className="mt-6">
                    <h3 className="text-[22px] md:text-[24px] leading-tight">{f.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-foreground">{f.body}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-white">{f.last}</p>
                  </div>
                </li>
              ))}
            </Row>
          </div>
        </Section>

        <Section id="why" band>
          <SectionHeader kicker="Why a story" title="It's ten at night and she's on her phone." />
          <div className="mt-14 grid md:grid-cols-3 gap-x-10 gap-y-14">
            <Scene visual={<Phone><PlainAd /></Phone>}>
              <p>
                She would love what you sell. Then your ad comes up, with a nice photo, a discount and a button.{" "}
                <span className="font-semibold text-white">She knows it's an ad before she has read a word, and she's gone.</span>
              </p>
            </Scene>
            <Scene
              visual={
                <Phone>
                  <LoopClip src="/video/drama/opening-1.mp4" poster={o1} label="The opening of Helmet Hair" />
                </Phone>
              }
            >
              <p>
                The next video is an old man in the back of a van. His wife told him she was at water aerobics, and he's holding
                her swimsuit. <span className="font-semibold text-white">Now she has to know where his wife is.</span>
              </p>
            </Scene>
            <Scene visual={<img src={viewer} alt="A woman on a sofa at night, caught up in something on her phone" loading="lazy" className="w-[240px] md:w-full aspect-[4/5] object-cover rounded-[10px] border border-border" />}>
              <p>
                Two minutes later she's still there. The only clue he has is a painting of a motorcycle, so when somebody finally
                asks who made it, <span className="font-semibold text-white">she wants to know too.</span>
              </p>
            </Scene>
          </div>
          <p className="mt-14 md:mt-20 text-center text-[34px] md:text-[52px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
            That answer is <span className="text-brand-cyan whitespace-nowrap">the ad.</span>
          </p>
          <div className="mt-8 text-center"><Cta /></div>
        </Section>

        <Section id="outcomes">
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
              className="md:col-span-5"
              title="One film keeps giving you new ads."
              body="The first seconds decide who stays, so every film comes with more than one beginning. When people have seen it too often, the same story comes back with a new cast, or as a cartoon."
            >
              <div className="w-full max-w-[640px] mx-auto flex items-center gap-2 sm:gap-3" aria-hidden="true">
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 flex-1">
                  {openings.map((o) => (
                    <img key={o.label} src={o.img} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded-md border border-brand-cyan" />
                  ))}
                </div>
                <Plus className="h-5 w-5 flex-none text-muted-foreground" />
                <div className="relative w-[20%]">
                  <img src={f1989} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded-md border border-border" />
                  <span className="absolute inset-x-0 bottom-2 text-center text-[12px] font-semibold text-white [text-shadow:0_1px_3px_#000]">The film</span>
                </div>
              </div>
            </Tile>
          </div>
        </Section>

        <Section id="how">
          <SectionHeader kicker="How it works" title="Your film is ready in under a week." />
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
            title="Start with one film for €345."
            lead="These are launch prices, about half of the regular ones, while I take on the first clients."
          />
          <ul className="mt-14 grid md:grid-cols-2 gap-7">
            {plans.map((p) => (
              <li key={p.name} className={`panel bg-background p-6 lg:p-8 flex flex-col ${p.tag ? "border-t-2 border-t-brand-cyan" : ""}`}>
                <h3 className="text-xl">
                  {p.name}
                  {p.tag && <span className="tag ml-3 -mt-1">{p.tag}</span>}
                </h3>
                <p className="mt-4 text-[15px] text-muted-foreground">
                  <span className="text-[44px] font-extrabold text-white tracking-[-0.03em] mr-2">{p.price}</span>
                  {p.per}
                </p>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  <span className="font-semibold text-brand-cyan">Launch price.</span> {p.regular} after that.
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-foreground">{p.body}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="flex-none text-[15px] font-semibold text-white">{p.videos} videos</span>
                  <span className="flex gap-[3px]" aria-hidden="true">
                    {Array.from({ length: p.videos }, (_, i) => (
                      <span key={i} className={`rounded-[2px] bg-brand-cyan w-[7px] ${i % 2 ? "h-[9px]" : "h-[13px]"}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{p.more}</p>
                {p.studios && (
                  <p className="mt-5 border-t border-border pt-4 text-[14px] text-muted-foreground">
                    <a className="text-link" href="#compare">At two AI video studios</a>: <span className="font-semibold text-white">{p.studios}</span>
                  </p>
                )}
                <div className="h-7" />
                <Cta className={`${p.tag ? "btn-primary" : "btn-secondary"} mt-auto w-full`} />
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
              <Cta className="btn-secondary mt-4 w-full" />
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground max-w-[640px] mx-auto">
            AI generation costs are included. Ad spend is yours.
          </p>
        </Section>

        <Section id="compare">
          <SectionHeader kicker="The difference" title="Six minutes here cost less than two at a studio." />
          <figure className="mt-14 max-w-[820px] mx-auto">
            <ul className="space-y-10">
              {compare.map((c) => (
                <li key={c.length}>
                  <h3 className="text-[19px]">{c.length}</h3>
                  <dl className="mt-3 space-y-2">
                    {[
                      { who: "Pricier studio", n: c.high },
                      { who: "Cheaper studio", n: c.low },
                      { who: "Here", n: c.mine, mine: true },
                    ].map((b) => (
                      <div key={b.who} className="grid grid-cols-[7.25rem_1fr] md:grid-cols-[8.5rem_1fr] items-center gap-3">
                        <dt className={`text-[14px] ${b.mine ? "font-semibold text-white" : "text-muted-foreground"}`}>{b.who}</dt>
                        <dd className="flex items-center gap-3">
                          <span aria-hidden="true" className={`flex-none h-[18px] rounded-r ${b.mine ? "bg-brand-cyan" : "bg-brand-outline"}`} style={{ width: `${(b.n / 7480) * 64}%` }} />
                          <span className={`text-[15px] tabular-nums ${b.mine ? "font-bold text-brand-cyan" : "text-foreground"}`}>{euro(b.n)}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
            <figcaption className="mt-10 text-[13px] leading-relaxed text-muted-foreground">
              Worked out from the prices on two studios' own pages on 27 December 2026,{" "}
              <a className="text-link" href="https://gisteo.com/ai-video-production-services/" target="_blank" rel="noopener">Gisteo</a> and{" "}
              <a className="text-link" href="https://scenemakers.club/ai-video-ad-cost" target="_blank" rel="noopener">The Scene Makers</a>, and
              turned from dollars into euros. My prices are the launch ones, for one film.
            </figcaption>
          </figure>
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

        <Section id="included" band>
          <SectionHeader kicker="What you get" title="All of this comes with every film." />
          <div className="mt-14 grid md:grid-cols-3 gap-7">
            <Tile className="bg-background" title="Five stories to choose from" body="Written for your product. You film one and keep the other four.">
              <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                {[kDoorbell, kCourt, kCrime, kPhone, kDrama].map((k) => (
                  <img key={k} src={k} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded" />
                ))}
              </div>
            </Tile>
            <Tile className="bg-background" title="A still of every shot" body="You see the whole film in pictures and change what you like before I film it.">
              <img src={board} alt="" loading="lazy" className="w-full rounded" />
            </Tile>
            <Tile className="bg-background" title="Two to five openings" body="The first seconds decide who stays, so each opening is a complete ad you can test.">
              <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                {openings.map((o) => (
                  <img key={o.label} src={o.img} alt="" loading="lazy" className="w-full aspect-[9/16] object-cover rounded" />
                ))}
              </div>
            </Tile>
          </div>
          <ul className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {included.map((f) => (
              <li key={f.title} className="flex gap-4">
                <IconTile icon={f.icon} />
                <div>
                  <h3 className="text-[17px] leading-snug">{f.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-foreground">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="panel bg-background mt-14 p-6 md:p-8 grid md:grid-cols-3 gap-x-10 gap-y-8">
            {extras.map((e) => (
              <div key={e.name}>
                <h3 className="text-[17px]">{e.name}</h3>
                <ul className="mt-3 space-y-2">
                  {e.items.map((t) => (
                    <li key={t} className="flex gap-2.5 text-[15px] leading-snug text-foreground">
                      <Check className="mt-0.5 h-4 w-4 flex-none text-brand-cyan" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center"><Cta /></div>
        </Section>

        <Section id="kinds">
          <SectionHeader
            kicker="Pick a story"
            title="Your ad borrows something people already watch for fun."
          />
          <div className="mt-14">
            <Row label="Kinds of film" cols="md:grid-cols-4 md:gap-y-10">
              {kinds.map((k) => (
                <li key={k.title}>
                  {k.img ? <Frame src={k.img} alt="" ratio="aspect-[4/5]" /> : <Chat />}
                  <h3 className="mt-4 text-[17px] leading-snug">{k.title}</h3>
                  <p className="mt-1 text-[15px] leading-snug text-foreground">{k.body}</p>
                </li>
              ))}
            </Row>
          </div>
          <h3 className="mt-16 text-center text-[24px] md:text-[28px]">Or let cartoon characters have the argument, at the same price.</h3>
          <div className="mt-8">
            <Row label="Six animated looks" cols="md:grid-cols-6 md:gap-4">
              {animated.map((a) => (
                <li key={a.line}>
                  <Frame src={a.img} alt={`${a.style}. ${a.what}`} />
                  <p className="mt-3 text-[15px] md:text-[14px] font-semibold leading-snug text-white">“{a.line}”</p>
                  <p className="mt-1.5 text-[13px] text-muted-foreground">{a.style}. Could sell {a.sells}.</p>
                </li>
              ))}
            </Row>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">I made the cartoon frames for this page, to show the looks.</p>
        </Section>

        <Section id="me" band>
          <div className="grid md:grid-cols-[220px_1fr] items-center gap-10 md:gap-14 max-w-[860px] mx-auto">
            <img src={portrait} alt="Rihards Zeila" width={220} height={220} loading="lazy" className="h-[180px] w-[180px] md:h-[220px] md:w-[220px] mx-auto rounded-full border-[3px] border-brand-cyan object-cover" />
            <div>
              <h2 className="text-[28px] md:text-[36px] leading-[1.12] text-center md:text-left">I've bought ads for 12 years. Now I film them too.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-foreground">
                I'm Rihards. I've handled up to $5M a year in ads, and taught it for five years on the Riga Business School MBA.
                I also run my own online stores and pay for their ads myself. That's how this started: the first film sells canvas
                prints from one of them.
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
          short
          title="What do you sell?"
          intro="Send me the link. I'll tell you whether a story would sell it and what I would open on. If a plain short ad would do better, I'll tell you that instead."
          placeholder="A link to the product, and a line about who buys it"
        />
      </main>
      <Footer />
    </div>
  );
};

export default DramaAds;
