import { Link } from "react-router-dom";
import type { ArticleCtaKind } from "@/lib/blog-core";
import NewsletterSignup from "@/components/NewsletterSignup";
import { CtaBand } from "@/components/system";

// The one invitation under an article, picked by its `cta` front matter (Founder OS: one deliberate CTA per piece).
const COPY = {
  consult: {
    eyebrow: "Work with me",
    heading: "Want this running in your business?",
    body: "I build the AI helpers that run your marketing, checked against real numbers, then hand them to your team.",
    button: "Apply to work with me",
    to: "/apply?from=article",
  },
  audit: {
    eyebrow: "Start small",
    heading: "Want to see one helper work on your account first?",
    body: "One helper built for your account in a week, usually the morning ad check: real orders against what the platform reports, losing campaigns flagged, five lines on why. Fixed fee.",
    button: "Ask about a first helper",
    to: "/#contact",
  },
} as const;

const ArticleCta = ({ kind }: { kind: ArticleCtaKind }) => {
  if (kind === "newsletter") {
    return (
      <section className="container section">
        <div className="panel p-6 lg:p-10">
          <NewsletterSignup source="blog-cta" />
        </div>
      </section>
    );
  }
  const c = COPY[kind];
  return (
    <section className="container section">
      <CtaBand kicker={c.eyebrow} title={c.heading} lead={c.body}>
        <Link to={c.to} className="btn-primary">
          {c.button}
        </Link>
      </CtaBand>
    </section>
  );
};

export default ArticleCta;
