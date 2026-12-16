import { Link } from "react-router-dom";
import type { Article } from "@/lib/blog-core";
import { formatDate } from "@/lib/blog";
import { drawings } from "./drawings";

const Meta = ({ article }: { article: Article }) => (
  <span className="text-xs text-muted-foreground tabular-nums">
    <span className="text-brand-cyan font-medium">{article.topic}</span> · {article.readingMinutes} min read ·{" "}
    {formatDate(article.date)}
  </span>
);

/* The same image card as the build log: frame, meta, title, one line, the "→" link. */
const BlogCard = ({ article }: { article: Article }) => {
  const Drawing = drawings[article.drawing];
  return (
    <Link to={`/blog/${article.slug}`} className="group flex flex-col">
      <div className="frame grid place-items-center px-8 transition-colors group-hover:border-brand-outline">
        {Drawing && <Drawing />}
      </div>
      <span className="mt-5">
        <Meta article={article} />
      </span>
      <h3 className="text-[19px] leading-snug mt-2 mb-1.5">{article.title}</h3>
      <p className="text-[14.5px] leading-relaxed text-foreground">{article.description}</p>
      <span className="more mt-auto pt-3 group-hover:underline underline-offset-4">→ Read the article</span>
    </Link>
  );
};

/* The newest article, wide: drawing on the left, the words on the right. */
export const FeaturedCard = ({ article }: { article: Article }) => {
  const Drawing = drawings[article.drawing];
  return (
    <Link to={`/blog/${article.slug}`} className="group grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12 items-center">
      <div className="frame grid place-items-center px-10 transition-colors group-hover:border-brand-outline">
        {Drawing && <Drawing />}
      </div>
      <div>
        <span className="tag">Newest</span>
        <div className="mt-4">
          <Meta article={article} />
        </div>
        <h2 className="text-[28px] md:text-[34px] leading-[1.15] mt-3 mb-3">{article.title}</h2>
        <p className="text-[16px] leading-relaxed text-foreground">{article.description}</p>
        <span className="more mt-5 group-hover:underline underline-offset-4">→ Read the article</span>
      </div>
    </Link>
  );
};

export default BlogCard;
