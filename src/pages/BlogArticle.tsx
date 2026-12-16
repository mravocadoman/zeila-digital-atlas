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
import portrait from "@/assets/rihards-portrait.webp";

const slugify = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
import NotFound from "./NotFound";

/**
 * Title on the black ground, the article on a white panel. Nothing here waits on an animation:
 * this is the page a LinkedIn DM lands on, and it has to read on the first paint.
 */
const BlogArticle = () => {
  const { slug = "" } = useParams();
  const article = getArticle(slug);
  // Top-level h2s get ids, and become the "On this page" list beside the text.
  const { html, toc } = useMemo(() => {
    const toc: { id: string; text: string }[] = [];
    const out = (article ? renderBody(article.body) : "").replace(/<h2>(.*?)<\/h2>/g, (_, inner: string) => {
      const id = slugify(inner);
      toc.push({ id, text: inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"') });
      return `<h2 id="${id}">${inner}</h2>`;
    });
    return { html: out, toc };
  }, [article]);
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
      <div className="read-progress" aria-hidden="true" />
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
            />
            <div className="mt-6 flex items-center justify-center gap-3 text-sm text-foreground">
              <img src={portrait} alt="" width={36} height={36} className="h-9 w-9 rounded-full ring-1 ring-brand-edge" />
              <span>
                Rihards Zeila · {formatDate(article.date)}
              </span>
            </div>
          </div>
        </header>

        <div className="container mt-14">
          <div className="-mx-8 bg-white px-6 py-10 sm:mx-0 sm:rounded-[10px] sm:px-10 lg:py-16">
            <div className="lg:grid lg:grid-cols-[180px_minmax(0,680px)] lg:justify-center lg:gap-14">
              {toc.length > 2 && (
                <nav aria-label="On this page" className="hidden lg:block">
                  <div className="sticky top-28">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#525252]">On this page</p>
                    <ol className="mt-4 space-y-2.5 border-l border-[#e5e5e5]">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a
                            href={`#${h.id}`}
                            className="-ml-px block border-l border-transparent pl-3 text-[13px] leading-snug text-[#404040] hover:border-[#111] hover:text-[#111]"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                </nav>
              )}
              <div className={toc.length > 2 ? "" : "lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-[680px]"}>
                <article
                  ref={body}
                  className="article-body prose sm:prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
                <aside className="mt-14 flex items-start gap-4 border-t border-[#e5e5e5] pt-8">
                  <img src={portrait} alt="" width={56} height={56} className="h-14 w-14 flex-none rounded-full" />
                  <div>
                    <p className="font-bold text-[#111]">Written by Rihards Zeila</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-[#404040]">
                      12 years buying ads, up to $5M a year, and five teaching digital marketing on the Riga Business
                      School MBA. I set up AI that does the repetitive marketing work and train teams to run it.
                    </p>
                    <Link to="/about" className="mt-2 inline-block text-[15px] font-semibold text-[#111] underline underline-offset-4">
                      More about me
                    </Link>
                  </div>
                </aside>
              </div>
            </div>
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
