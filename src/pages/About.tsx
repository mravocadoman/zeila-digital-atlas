import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";

import portrait from "@/assets/rihards-portrait.webp";

import Navigation from "@/components/Navigation";
import SpeakingTeaching from "@/components/SpeakingTeaching";
import Timeline from "@/components/Timeline";
import Credentials from "@/components/Credentials";
import Footer from "@/components/Footer";
import { CtaBand, SectionHeader } from "@/components/system";

/**
 * Everything that belongs in a CV but doesn't sell a consultation: the full teaching history,
 * career timeline, and credentials.
 */
const About = () => {
  usePageMeta(
    "About Rihards Zeila | Career, teaching and credentials",
    "Rihards Zeila's career, teaching and credentials: 12 years buying ads, five years teaching the Riga Business School MBA, and every lecture, workshop and podcast.",
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="container pt-[128px] md:pt-[168px]">
          <div className="mx-auto mb-7 h-[160px] w-[160px] rounded-full bg-brand-cyan p-[3px]">
            <img src={portrait} alt="Rihards Zeila" className="h-full w-full rounded-full object-cover" width="600" height="600" loading="eager" />
          </div>
          <SectionHeader
            page
            kicker="About"
            title="Twelve years of paid media, teaching, and a lot of airports."
            lead={
              <>
                The full record: every lecture, workshop, panel and podcast, the career timeline, and the credentials
                behind it. If you're here to hire rather than to read,{" "}
                <Link to="/#engagements" className="text-link">
                  the work I do is over here
                </Link>
                .
              </>
            }
          />
        </section>

        <SpeakingTeaching />
        <Timeline />
        <Credentials />

        <section className="container section">
          <SectionHeader kicker="In their words" title="One more reference" />
          <figure className="panel p-6 lg:p-8 mt-14">
            <blockquote className="text-[17px] leading-relaxed text-foreground mb-5">
              &ldquo;Goal-oriented, brave and active professional who always strives for growth and development, while
              maintaining the belief that work should bring joy and be interesting. Rihards has excellent sales and
              persuasion skills. He creates a pleasant, open and friendly first impression.&rdquo;
            </blockquote>
            <figcaption className="pt-4 border-t border-border">
              <span className="font-semibold text-white">Evita Jaunozola</span>
              <span className="text-muted-foreground">, StartSchooler</span>
            </figcaption>
          </figure>
        </section>

        <section className="container section">
          <CtaBand kicker="Next step" title="Want to work together?">
            <Link to="/#contact" className="btn-primary">
              Book a 30-minute call
            </Link>
          </CtaBand>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
