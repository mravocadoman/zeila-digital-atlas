import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { getArticles } from "@/lib/blog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup, { ISSUE_DAY } from "@/components/NewsletterSignup";
import BlogCard from "@/components/blog/BlogCard";
import { SectionHeader } from "@/components/system";

// The newsletter landing page, in the course's seven parts: promise, who it is for, what each issue holds,
// recent topics, who writes it, questions, and the signup again. Every fact here is already on the site.
const ISSUE = [
  ["A story from the week", "Something that happened in an ad account I run, with the numbers, told the way it happened."],
  ["One system", "The setup behind it: the rule, the prompt or the automation, explained so you can copy it."],
  ["Two or three useful links", "What changed in Meta ads or in AI tools that week, and whether it matters for your account."],
  ["One invitation, at most", "If I have something to offer, like a guide, an opening for a first automation or a call, it sits in one clearly marked place."],
];

const FAQ = [
  ["How often?", `Once a week, on ${ISSUE_DAY}.`],
  ["What does it cost?", "Nothing."],
  ["Can I leave?", "Yes. Every email has a one-click unsubscribe link at the bottom."],
  ["Will you share my email?", "No. It is used for this newsletter and nothing else."],
];

const Newsletter = () => {
  usePageMeta(
    "Newsletter | Rihards Zeila",
    `One email every ${ISSUE_DAY} on running Meta ads with AI: a story from a real account, the system behind it and what to do in yours.`,
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const recent = getArticles().slice(0, 3);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="container pt-[128px] md:pt-[168px]">
          <SectionHeader
            page
            kicker="Newsletter"
            title="Running ads with AI, one email a week"
            lead={`For founders and heads of growth who spend real money on Meta ads and want the AI part to make money rather than noise. Written by me every ${ISSUE_DAY}, from the accounts I run. Free, and you can unsubscribe in one click.`}
          />
          <div className="panel p-6 lg:p-8 mt-14 max-w-[640px] mx-auto">
            <NewsletterSignup source="newsletter-page" intro={false} />
          </div>
        </section>

        <section className="container section">
          <SectionHeader kicker="Every issue" title="What each issue holds" />
          <div className="mt-14 grid md:grid-cols-2 gap-x-10">
            {ISSUE.map(([title, body], i) => (
              <div key={title} className="border-t border-border pt-7 pb-10">
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-2xl mt-3.5 mb-2">{title}</h3>
                <p className="text-[15px] leading-relaxed text-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {recent.length > 0 && (
          <section className="container section">
            <SectionHeader kicker="Recent topics" title="The kind of thing I write about" />
            <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {recent.map((a) => (
                <BlogCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}

        <section className="container section">
          <SectionHeader
            kicker="Who writes it"
            title="Rihards Zeila"
            lead={
              <>
                I have managed up to $5M a year in ad spend, taught digital marketing on the Riga Business School MBA
                from 2021 to 2026, and run my own businesses on the AI systems I write about.{" "}
                <Link to="/about" className="text-link">More about me</Link>.
              </>
            }
          />
        </section>

        <section className="container section">
          <SectionHeader kicker="Questions" title="Before you sign up" />
          <dl className="mt-14 grid md:grid-cols-2 gap-x-10">
            {FAQ.map(([q, a]) => (
              <div key={q} className="border-t border-border pt-5 pb-7">
                <dt className="text-lg font-bold text-white">{q}</dt>
                <dd className="text-[15px] text-foreground mt-1">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="container section">
          <div className="panel p-6 lg:p-10">
            <NewsletterSignup source="newsletter-page-bottom" compact />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Newsletter;
