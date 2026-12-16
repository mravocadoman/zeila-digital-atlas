import { Link } from "react-router-dom";
import type { Article } from "@/lib/blog-core";
import { drawings } from "./drawings";

/* The same image card as the build log: frame, title, one line, the "→" link, a meta line. */
const BlogCard = ({ article }: { article: Article }) => {
  const Drawing = drawings[article.drawing];
  return (
    <Link to={`/blog/${article.slug}`} className="group flex flex-col">
      <div className="frame grid place-items-center px-8">{Drawing && <Drawing />}</div>
      <h3 className="text-[19px] leading-snug mt-5 mb-1.5">{article.title}</h3>
      <p className="text-[14.5px] leading-relaxed text-foreground">{article.description}</p>
      <span className="more mt-auto pt-3 group-hover:underline underline-offset-4">→ Read the article</span>
      <span className="block border-t border-border mt-[18px] pt-3 text-xs italic text-muted-foreground">
        {article.topic} · {article.readingMinutes} min read
      </span>
    </Link>
  );
};

export default BlogCard;
