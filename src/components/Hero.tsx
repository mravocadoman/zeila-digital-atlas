import { Link } from "react-router-dom";
import portrait from "@/assets/rihards-portrait.webp";
import { FactsRow } from "@/components/system";

const facts: [string, string][] = [
  ["12 yrs", "buying ads, up to $5M a year"],
  ["40+", "automations running my two businesses"],
  ["36.34", "ROAS for a Latvian outlet store"],
  ["5 yrs", "teaching the RBS MBA"],
];

/* Centred: the photo in a 3px cyan ring, the name as kicker, the offer, two buttons, four facts. */
const Hero = () => (
  <section className="container pt-[128px] md:pt-[168px]">
    <div className="text-center">
      <div className="mx-auto mb-7 h-[112px] w-[112px] md:h-[200px] md:w-[200px] rounded-full bg-brand-cyan p-[3px]">
        <img
          src={portrait}
          alt="Rihards Zeila, who builds AI marketing teams, based in Riga, Latvia"
          className="h-full w-full rounded-full object-cover"
          width="600"
          height="600"
          loading="eager"
        />
      </div>
      <span className="kicker">Marketing consultant · Riga</span>
      <h1 className="mx-auto mt-[18px] max-w-[820px] text-[38px] leading-[1.07] sm:text-5xl md:text-[52px] md:leading-[1.05] tracking-[-0.035em]">
        Hi, I'm Rihards. I set up AI to do your repetitive marketing work,{" "}
        <span className="text-brand-cyan">and train your team to run it.</span>
      </h1>
      <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.65] text-foreground">
        I've bought ads for 12 years, up to $5M a year, and taught digital marketing on the Riga Business School
        MBA for five. The AI I set up for clients is the same kind that runs my own two businesses: every morning it
        checks the ads against real orders and says what is losing money, posts go out on their own and leads get
        routed. Someone on your team approves anything that matters.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <Link to="/apply?from=hero" className="btn-primary">
          Book a 30-minute call
        </Link>
        <Link to="/builds" className="btn-secondary">
          See it running in my own businesses
        </Link>
      </div>
    </div>
    <FactsRow facts={facts} className="mt-[72px]" />
  </section>
);

export default Hero;
