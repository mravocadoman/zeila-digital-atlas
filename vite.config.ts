import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "fs";
import { parseArticle, previewHtml } from "./src/lib/blog-core";

const SITE = "https://rihardszeila.com";

/*
 * Link previews for the blog. Chat apps and LinkedIn read meta tags without running
 * JavaScript, so each article gets its own copy of the built index.html with its own
 * title, description and image: dist/blog/<slug>/index.html, plus dist/blog/index.html.
 * Same app, same bundle; any host that serves a real file before the SPA fallback works.
 */
const blogPreviews = (): Plugin => ({
  name: "blog-previews",
  apply: "build",
  closeBundle() {
    const dist = path.resolve(__dirname, "dist");
    const src = path.resolve(__dirname, "src/content/blog");
    const base = readFileSync(path.join(dist, "index.html"), "utf8");
    const write = (dir: string, meta: Parameters<typeof previewHtml>[1]) => {
      mkdirSync(path.join(dist, dir), { recursive: true });
      writeFileSync(path.join(dist, dir, "index.html"), previewHtml(base, meta));
    };
    write("blog", {
      title: "Blog | Rihards Zeila",
      description: "How I run ads and automation in practice, in plain words: the setups, the prompts and the numbers.",
      url: `${SITE}/blog`,
      image: `${SITE}/og/blog.jpg`,
    });
    // The AI drama ads offer. Keep the words in step with src/pages/DramaAds.tsx.
    write("drama-ads", {
      title: "AI drama ads from €345 | Rihards Zeila",
      description: "I write, cast and film a short comedy or drama with AI, and your product turns up when the story needs it. One to six minutes, done for you.",
      url: `${SITE}/drama-ads`,
      image: `${SITE}/og/drama-ads.jpg`,
    });
    // The founding page of Ad Engine Room: live, but only by its link. To list it, drop `noindex` and add it to the sitemap.
    write("ad-engine-room", {
      title: "Ad Engine Room: the AI ad system for your own Claude or Codex",
      description: "The AI ad system that runs our stores, packed so you can build it in your own Claude or Codex. 20 founding places at €390 until 31 January.",
      url: `${SITE}/ad-engine-room`,
      image: `${SITE}/og/ad-engine-room.jpg`,
      noindex: true,
    });
    for (const file of readdirSync(src).filter((f) => f.endsWith(".md"))) {
      const a = parseArticle(file.slice(0, -3), readFileSync(path.join(src, file), "utf8"));
      write(`blog/${a.slug}`, {
        title: `${a.title} | Rihards Zeila`,
        description: a.description,
        url: `${SITE}/blog/${a.slug}`,
        image: `${SITE}/og/blog-${a.slug}.jpg`,
      });
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: true,
    port: 8080,
    // The form endpoints are PHP (public/api). Run `npm run api` beside `npm run dev` to try the forms locally.
    proxy: { "/api": "http://localhost:8090" },
  },
  plugins: [react(), blogPreviews()],
  build: {
    rollupOptions: {
      // retreats/index.html only carries /retreats' own link-preview tags; see the note in it.
      input: {
        index: path.resolve(__dirname, "index.html"),
        retreats: path.resolve(__dirname, "retreats/index.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
