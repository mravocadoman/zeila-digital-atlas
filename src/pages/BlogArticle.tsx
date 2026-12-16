import { useEffect, useMemo, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { formatDate, getArticle, getArticles, renderBody } from "@/lib/blog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BlogCard from "@/components/blog/BlogCard";
import ArticleCta from "@/components/blog/ArticleCta";
import NewsletterSignup from "@/components/NewsletterSignup";
import { SectionHeader } from "@/components/system";
import NotFound from "./NotFound";

/**
 * Title on the black ground, the article on a white panel. Nothing here waits on an animation:
 * this is the page a LinkedIn DM lands on, and it has to read on the first paint.
 */
const BlogArticle = () => {
  const { slug = "" } = useParams();
  const article = getArticle(slug);
  const html = useMemo(() => (article ? renderBody(article.body) : ""), [article]);
  const body = useRef<HTMLElement>(null);

  // A Copy button on every prompt and code box: the readers are on phones, and long-press
  // selection inside a scrolling box is where a copy-paste step falls apart. Added after render,
  // so the boxes read fine without it.
  useEffect(() => {
    const boxes = body.current?.querySelectorAll<HTMLPreElement>("pre:not(.flow)") ?? [];
    boxes.forEach((pre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.onclick = () =>
        navigator.clipboard?.writeText(pre.querySelector("code")?.innerText ?? pre.innerText).then(() => {
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = "Copy"), 1500);
        });
      pre.appendChild(btn);
    });
    return () => boxes.forEach((pre) => pre.querySelector(".copy-btn")?.remove());
  }, [html]);

  usePageMeta(
    article ? `${article.title} | Rihards Zeila` : "Page not found | Rihards Zeila",
    article?.description,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) return <NotFound />;
  const others = getArticles()
    .filter((a) => a.slug !== slug)
    .slice(0, 3);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <header className="container pt-[128px] md:pt-[168px]">
          <Link to="/blog" className="more">
            ← Blog
          </Link>
          <div className="mt-8">
            <SectionHeader
              page
              kicker={`${article.topic} · ${article.readingMinutes} min read`}
              title={article.title}
              lead={`Rihards Zeila · ${formatDate(article.date)}`}
            />
          </div>
        </header>

        <div className="container mt-14">
          <div className="bg-white rounded-[10px] px-5 py-10 sm:px-10 lg:py-16">
            <article
              ref={body}
              className="article-body prose prose-lg mx-auto max-w-[680px]"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>

        <ArticleCta kind={article.cta} />
        {article.cta !== "newsletter" && (
          <section className="container section">
            <div className="panel p-6 lg:p-8">
              <NewsletterSignup source="blog" compact />
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section className="container section">
            <SectionHeader kicker="Keep reading" title="More articles" />
            <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {others.map((a) => (
                <BlogCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default BlogArticle;
