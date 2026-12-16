import { useEffect, useState } from "react";
import { usePageMeta } from "@/i18n/lang";
import { getArticles } from "@/lib/blog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BlogCard, { FeaturedCard } from "@/components/blog/BlogCard";
import { SectionHeader } from "@/components/system";

/**
 * English only. Latvian articles live on marketingaskola.lv/blogs.
 * The newest article sits wide on top; topic chips filter the grid below it.
 */
const Blog = () => {
  usePageMeta(
    "Blog | Rihards Zeila",
    "How I run ads and automation in practice, in plain words: the setups, the prompts and the numbers.",
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [featured, ...rest] = getArticles();
  const topics = ["All", ...new Set(rest.map((a) => a.topic))];
  const [topic, setTopic] = useState("All");
  const shown = topic === "All" ? rest : rest.filter((a) => a.topic === topic);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="container pt-[128px] md:pt-[168px]">
          <SectionHeader
            page
            kicker="Articles"
            title="Blog"
            lead="How I run ads and automation in practice, in plain words: the setups, the prompts and the numbers."
          />
          {featured && (
            <div className="mt-16 pb-16 border-b border-border">
              <FeaturedCard article={featured} />
            </div>
          )}

          <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                aria-pressed={topic === t}
                className={`rounded-full border px-4 py-1.5 text-[13px] transition-colors ${
                  topic === t
                    ? "border-white bg-white text-background font-medium"
                    : "border-brand-edge text-foreground hover:border-brand-outline"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-14">
            {shown.map((a) => (
              <BlogCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
