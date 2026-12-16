import { useEffect } from "react";
import { usePageMeta } from "@/i18n/lang";
import { getArticles } from "@/lib/blog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BlogCard from "@/components/blog/BlogCard";
import { SectionHeader } from "@/components/system";

/**
 * English only. Latvian articles live on marketingaskola.lv/blogs, which is where the
 * /lv menu and the LV flag on blog pages send people.
 */
const Blog = () => {
  usePageMeta(
    "Blog | Rihards Zeila",
    "How I run ads and automation in practice, in plain words: the setups, the prompts and the numbers.",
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
            kicker="Articles"
            title="Blog"
            lead="How I run ads and automation in practice, in plain words: the setups, the prompts and the numbers."
          />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
            {getArticles().map((a) => (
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
