# zeila-digital-atlas — rihardszeila.com

Personal site for Rihards Zeila. Vite + React 18 + TypeScript + Tailwind + shadcn/ui.
Originally built in Lovable; development moved local 2026-09-08.

## Commands

```sh
npm run dev      # vite dev server, port 8080 (fixed in vite.config.ts)
npm run build    # -> dist/
npm run lint
```

## Layout

Five routes in `src/App.tsx`, English only (see Languages), plus a NotFound catch-all:

- `/` — the homepage (`pages/Index.tsx`), rebuilt 2026-11-28 around one offer: "AI marketing team,
  installed" (helpers built for a client's team, then handed over). The account audit offer is gone; the
  ladder is strategy session → first helper → AI marketing team → run and improve → training. Section order
  matters: it runs offer → proof → process → credibility → close.
- `/about` — everything CV-shaped that doesn't sell a consultation: SpeakingTeaching,
  Timeline, Credentials. Nothing was deleted in the 2026-09-09 rebuild, it moved here.
- `/work-with-me` — the training landing page, kept as a subordinate deep link for
  universities and EU programmes. Has its own `.wwm-*` token scope and injects its own
  fonts (Fraunces / Inter Tight / JetBrains Mono) in a `useEffect`. **Deliberately not
  restyled** to match the homepage — it targets a different buyer.
- `/retreats` — added 2026-10-14, rebuilt four times that day. The outreach page sent to
  yoga and retreat centres: "The Season Residency", a marketer on site for a season, paid in
  a room and the practice. **Unlisted on purpose**: noindex, not in the nav or sitemap,
  English only with no `/lv` mirror, own header and footer. A room-and-board offer on the
  public consulting site would undercut the consulting rates.
  - **Link previews** come from `retreats/index.html`, a second Vite entry (see
    `vite.config.ts`) that the host serves for `/retreats`. Chat apps read meta tags without
    running JS, so `usePageMeta` can't reach them; without this file every shared link showed
    the consulting card. `public/og-retreats.jpg` is a headless-Chrome screenshot of a
    1200x630 HTML card over the shala photo.
  - It speaks the reader's language: the offer is a treatment menu ("Included" down the
    right, "The exchange" where the price goes), the hours are a day's rhythm (a sticky
    stage crossfades five photos while a sun travels a sunrise-to-sunset arc). **No
    timestamps on the routine** (Rihards, 2026-10-19): the moments have no times and the
    sun moves by their order, not a clock, the note is
    a postcard with a CSS-masked perforated stamp.
  - Look and motion: `.rt-theme` in index.css redefines the shadcn tokens (linen, ink,
    terracotta; `.rt-dark` olive band), Instrument Serif + Inter Tight, film grain. Anything
    that starts hidden is gated behind `.rt-live`, set from inside a real rAF; scroll-driven
    effects (`animation-timeline: view()`) only translate or fade words from 18%, never to 0.
  - Photos in `src/assets/retreat/` are gpt-image-2 mood shots ("warm analogue film, golden
    light, linen/terracotta/sage, no people, no text"). Keep them peopleless and placeless:
    on a page sent to real centres a figurative shot reads as a fake client or venue. Sora
    video (`/v1/videos`) 404s on this key and Higgsfield had 0 credits, so the hero moves
    with CSS (slow push + drifting light leak) rather than video.
  - **Verify with `node scripts/shoot.mjs URL OUTDIR WIDTH HEIGHT [#id|#id+px|px ...]`**,
    not the Claude Code browser pane: the pane stops repainting this page after a scroll
    (headline, photos and day strip all came back blank while the DOM was fine). The script
    drives headless Chrome over CDP, preloads lazy images and scrolls in steps so observers
    and scroll timelines fire.
- `/blog`, `/blog/:slug` — added 2026-10-24, the destination for the LinkedIn lead-magnet posts.
  It replaced the standalone kit pages. Design: `docs/superpowers/specs/2026-10-24-blog-design.md`.
  **English only.** Latvian articles live on marketingaskola.lv/blogs.
  - **Articles** are `src/content/blog/<slug>.md` with flat front matter (`title`, `description` ≤160,
    `date`, `topic`, `drawing`, `order`), parsed by `src/lib/blog-core.ts` and rendered with `marked`.
    `drawing` keys a line drawing in `components/blog/drawings.tsx`. A new article is one file plus,
    if needed, one drawing.
  - **Styled blocks** are plain HTML in the Markdown, styled under `.article-body` in index.css:
    `.callout` (amber) / `.callout callout--cyan`, `.stat`, `.cards` > `.card`, `pre.flow`, `tr.hl` /
    `span.hl`. The article body is white (diagrams sit unframed on it); links and stats use `#0277a8`, never bright cyan.
  - **Link previews:** the `blogPreviews` plugin in `vite.config.ts` writes `dist/blog/<slug>/index.html`
    with each article's own tags, the same trick as `/retreats`. Images are `public/og/blog-<slug>.jpg`
    (1200×630, rendered from an HTML card with `scripts/shoot.mjs`).
  - **Never hint at what the print-on-demand shop sells** (Rihards, 24 Oct): no portraits, canvas,
    glasses, theme collections or franchise wording, and never its name, anywhere in this repo.
  - `public/kits/*.html` are now forwarding stubs to the articles, so old DM and Featured links still land.
  - **How articles are written: `docs/blog-style.md`** (Rihards, 2026-10-26: "make so that normal humans can
    understand and implement it"). Every article and future lead magnet is plain language for a non-developer:
    hook, "What you need", "How it works", numbered steps with copy-paste prompts, "Where it goes wrong",
    "Start here today", and all code/tables/internals folded into a `<details>` "For your developer" section.
    `BlogArticle` adds a Copy button to every prompt and code box.
  - Checks: `node src/lib/blog-core.test.ts` (parser and preview tags) and `node scripts/check-articles.mjs`
    (the article shape, no developer jargon or em dashes in the main text, 900 to 2,400 words, no shop hints,
    no kit leftovers).
- `/builds`, `/builds/:slug`: added 2026-12-16, the public build log ("building in public" for every project).
  - **Source is the Obsidian vault**, `~/Documents/Obsidian Vault/builds/<slug>.md` (format and writing rules in
    `builds/_FORMAT.md` there). `node scripts/sync-builds.mjs [--shots]` copies only `public: true` files into
    `src/content/builds/`, recomputes `stats.json` (changes per month from local git, for the charts) and with
    `--shots` re-screenshots each live site into `public/builds/<slug>/home.jpg`. It runs on the Mac only; commit its output.
  - Edit a log in the vault, never in `src/content/builds/` (the next sync overwrites it).
  - Pages are a calm changelog on paper: dated rows, cover screenshots, a status tag (dot plus word, never colour
    alone). A `## Next` checklist (`- [x]` / `- [ ]`) becomes `build.next` and renders as "N of M done" with a
    progress bar; an image line `![caption](/builds/<slug>/<file>.jpg)` inside a log entry becomes a captioned
    figure (the parser refuses images outside the project's own folder). The heatmap shows 12 months, 6 on phones.
  - `FORBIDDEN` in `src/lib/builds-core.ts` blocks the print-on-demand stores' names and products; the sync refuses a
    file that has one and `node src/lib/builds-core.test.ts` (in the deploy) re-checks the copies.
  - The homepage carries one quiet band after Case studies, `components/builds/BuildingNow.tsx` (the three newest
    updates, lazy-loaded in its own chunk). It is proof, not a section of cards: keep it to three lines.
  - The daily scheduled task `build-log-daily` (21:45) writes new entries in the vault, syncs, pushes, republishes the private "Build backlog" artifact and adds Notion idea rows.
- `src/components/ui/` is stock shadcn — don't hand-edit, regenerate.

## Languages

**English only since 2026-11-21.** The Latvian `/lv` mirror (added 2026-09-29) was removed because
it read badly (Rihards). Latvian content belongs on marketingaskola.lv, not here.

- Old `/lv` URLs 301 to the English page in `public/.htaccess`, and `FromLatvian` in `App.tsx`
  does the same client-side. hreflang tags and the `/lv` sitemap entries are gone.
- `useLang()` in `src/i18n/lang.tsx` still returns `{ lang, t, to }` so every call site compiles:
  `t("English", "Latviski")` returns the English argument and `to(path)` returns the path. Drop the
  Latvian argument from a file when you next edit it; don't add new Latvian strings.
- The desktop nav collapses to the hamburger below `xl`; that breakpoint was set for the longer
  Latvian labels and could move back to `lg` if the English menu fits.

## Colour

Rebuilt 2026-12-16 after "way too blue, no contrast, hard to read" (Rihards). Three grounds, alternated so no
two navy sections touch, and the tokens in `src/index.css` decide everything:

- **Navy** `:root` (#002138): hero, results and case studies, contact, page mastheads.
- **Paper** `.paper` (#f7f6f2, ink #26323c, headings navy): long reading sections, the build log body, blog list.
  `.paper` is a scope class that redefines every shadcn token, the same trick as `.rt-theme`; put it on a section.
- **Ink** `bg-sunken` (#0e141b): proof strip, free course, timeline, footer.
- Cyan is an accent only: eyebrows on navy, the primary button, status dots. **Never cyan text on paper** (1.9:1);
  on paper the eyebrow, rules and buttons go navy. Amber (#f5a524) marks one thing per screen ("Most common",
  quote marks, the hero line). No other blue, no glow, no magenta.
- Tailwind: `text-title` / `border-title` = the heading colour of the current ground (white on navy, navy on paper);
  `brand.{navy,ink,paper,cyan,amber,amber-ink}` for fixed values. The colour is called `title`, not `heading`,
  because `.text-heading` is already a font-size utility.
- Measured: navy on paper 15.2:1, body ink on paper 12.1, muted #55616b on paper 5.9, #dbdbdb body on navy 11.9,
  navy on cyan 8.0. Every page clears AA (checked with headless Chrome over all text nodes).

## Type system

Two utility classes in `src/index.css` drive every heading and paragraph, so changing
them propagates site-wide:

- `.heading-elegant` — Archivo, bold, tracking-tight, **sentence case**. It used to
  apply `uppercase` globally; that was removed on purpose (all-caps at paragraph
  length is a readability problem). Don't put it back.
- `.body-clean` — Archivo 400.
- `.eyebrow` / `.numeral` — Orbitron. This is where the synthwave signature survives:
  small labels and stat numerals only, never running text.

## Motion

Added 2026-09-09 for "cool animations and SOME synthwave mood". The budget is
deliberately small — one orchestrated moment, not effects everywhere:

- `.synthwave-horizon` — a perspective grid receding to the horizon, in the hero **only**. Since 2026-12-16 the
  grid is faint white and the horizon line is amber with no glow; the magenta is gone.
- `.rise` — staggered hero entrance, driven by inline `animationDelay`.
- `.lift` — cards translate up 3px on hover instead of glowing.
- `useCountUp` — stats tick up when scrolled into view.

Everything above is disabled under `prefers-reduced-motion: reduce`.

- `useReveal()` — sections rise in on scroll. `useReveal("card")` does the same
  per element, which is what the WhoFor / Engagements cards use so each one
  animates as *it* reaches the fold rather than all firing when the section top
  crosses it. `.stagger` (section-level, all at once) still exists for tight rows
  like ResultsBand.

## Hero composition

The horizon line is not decoration floating behind the hero — it is the ground
Rihards stands on, and it is aligned to the **middle of the CTA buttons**:

- the grid is `lg:items-end`, so both column bottoms meet on one baseline
- the portrait column carries `lg:pb-6` (24px = half a 48px button), which puts
  the line exactly on the buttons' mid-height
- `.hero-line` runs off to the right (`right: -60vw`) and `.hero-grid` recedes below it

Change the button padding and that alignment breaks — re-measure rather than eyeballing.

## Section graphics

The generated cyan schematics (`src/assets/gfx/`) were removed on 2026-12-16: on paper sections they read as
stock AI decoration. Cards now carry a heading and a navy top rule instead. If a graphic ever comes back, keep it
abstract: a figurative AI illustration reintroduces the credibility problem the AI headshot had.

**The rule that matters here** — this bit the same way three times, so it is worth
stating plainly. **Never hide content until you have proven the render loop is
running.** `animation: … both` pins an element to the animation's *first* keyframe
when animations don't run, so "hide it, then animate it back" fails to permanently
invisible. A timer-based failsafe does not save you — it applies the same animation.
`useReveal` therefore arms only from inside a real `requestAnimationFrame` callback:
no frame ever painted ⇒ nothing is ever hidden.

**The corollary:** animation must never be what makes content correct
or visible. `useCountUp` renders the *real* string unless a live animation frame
overwrites it, so if `requestAnimationFrame` never runs the visitor sees "$5M+",
not "$0M+" — an earlier version got this backwards and rendered zeros. Same
principle as the `useScrollAnimation` note below. Neither rAF nor
IntersectionObserver fires inside the Claude Code browser pane, which is a useful
free test of these failure paths. `src/hooks/use-count-up.test.mjs` checks the
stat parser: `node src/hooks/use-count-up.test.mjs`.

**Neon is gone** (2026-09-09, finished 2026-12-16). Cyan marks eyebrows on navy and nothing structural:
`--border` and `.section-rule` are neutral now. It was deliberately stripped from card borders, hover states, the
CTA glow, and decorative glyphs. `border-hover` and `card-luxury` no longer carry glow
shadows. If a change starts adding `shadow-[0_0_Npx_rgba(3,195,248,...)]` back, that's
the thing that was removed on purpose.

## Backend

**No Lovable, no Supabase since 2026-11-28** (Rihards: "let's move completely away from lovable"). The forms post to
three PHP files in `public/api/`, which Vite copies into `dist/` and the deploy rsyncs to SiteGround (PHP 8.2):

- `contact.php` (contact form and /work-with-me), `apply.php` (/apply) mail Rihards at rihards.zeila@gmail.com through
  SiteGround's own `mail()`, from forms@rihardszeila.com with the visitor as Reply-To.
- `newsletter.php` adds the reader to the Sender group "Rihards Zeila (EN)" (`dN2qwz`) through the Sender API.
- `_rz.php` holds the shared validation and the Sender call; `.htaccess` refuses to serve anything under `api/_`.
- The only secret, `SENDER_API_TOKEN`, is a GitHub Actions secret. The deploy writes it to `rz-secrets.json` in the
  folder above `public_html`, which the web cannot reach and rsync never touches. Rihards sets it with
  `gh secret set SENDER_API_TOKEN` (it reads the value from stdin; never paste it in chat).
- Checks: `php tests/api.test.php` (validation and the Sender logic with a fake HTTP call). Local forms: `npm run api`
  (php -S on 8090) beside `npm run dev`, which proxies `/api`.
- The old Lovable Cloud project (Supabase `nxbphdutlskrslzbcknd`, Lovable project 8429d805) is no longer called by
  anything; delete it in Lovable once the new endpoints are live.

## Photography

The real brand photo, sourced from marketingaskola.lv (`/img/team/rihards-founder-brand.webp`),
then **mirrored** so he faces into the copy, and **background-keyed to transparency**.

| File | Renders at |
|---|---|
| `src/assets/rihards-headshot.webp` | Homepage hero — sits directly on the section, no frame |
| `src/assets/rihards-about.webp` | `/about` and `/work-with-me` |
| `public/rihards-headshot.jpg` | `og:image` — flattened onto navy, 1000x1000. Social scrapers render alpha as black, so this one must stay opaque. |

**How the key was done, if it ever needs redoing:** the original background is a flat
`(2,13,28)`. Do *not* key on brightness — the subject's darkest neutrals reach `(14,14,14)`,
only ~18 units away, and a brightness key speckles holes through the shirt. Key on the blue
cast instead (`b - r > 9 and b < 70`), flood-filled inward from the frame edges so interior
dark pixels can't be reached. The `b < 70` guard is what protects the cyan disc.

Partner logos are WebP, downscaled to 600px wide (they render at 56px tall). They are
mid-grey source art, displayed with `brightness-0 invert` so they read as white on navy —
that lifted the strip from 2.40:1 to 12.85:1 contrast. Don't drop the invert.

## Gotchas

- **`.env` is committed on purpose.** It holds only `VITE_`-prefixed values (today just the empty GA4 id), which
  Vite bakes into the client bundle anyway. Nothing secret is in it; don't "fix" it by gitignoring.
- **Hosting is SiteGround, deployed by GitHub Actions on every push to `main`** (since 2026-10-26;
  Lovable retired, it was too expensive for what it did). `.github/workflows/deploy.yml` runs these steps:
  1. `npm ci`, the two blog checks and `npm run build`.
  2. rsync of `dist/` over SSH into `www/rihardszeila.com/public_html` (`--delete`, `.well-known` kept).
  3. A file-count check on the server, a cache flush (`site-tools-client domain-all update id=1 flush_cache=1`)
     and a smoke test against the server's IP.

  A red run shows which step died. `gh workflow run deploy.yml` redeploys without a commit.
  - **SSH:** `u410-pxfgugn3qhhi@gnldm1126.siteground.biz`, port 18765, key `~/.ssh/rihardszeila_deploy`
    (no passphrase; public half imported in Site Tools → Devs → SSH Keys Manager as `github-deploy`). The
    same values are the repo's `SG_HOST`, `SG_PORT`, `SG_USER`, `SG_PATH` and `SG_SSH_KEY` secrets.
  - **DNS is at SiteGround** (`ns1/ns2.siteground.net`, set at the Namecheap registrar). The A records for
    `@` and `www` point to `35.214.201.215`. The A records still sitting in Namecheap's own zone are unused.
    Mail for the domain now routes to SiteGround (MX `mailspamprotection.com`); the old Namecheap email
    forwarding no longer applies, so any `@rihardszeila.com` forward lives in Site Tools → Email → Forwarders.
  - **TLS** is a Let's Encrypt wildcard (`*.rihardszeila.com` + apex) that SiteGround issues and renews.
  - **`public/.htaccess`** forces https without www, strips trailing slashes, serves `/retreats` and
    `/blog/<slug>` as their own preview files (`DirectorySlash Off` + an `index.html` rewrite), falls back to
    the SPA, and caches `/assets` for a year. Tested on a local Apache 2.4 and on the server.
    **SiteGround's nginx serves files that exist before `.htaccess` runs**, so the `/kits/*.html` 301s never
    fire: the forwarding stubs answer instead, and they're what makes old kit links work.
  - **Check a deploy** by asking for a title only the new commit has:
    `curl -s https://rihardszeila.com/blog/<slug> | grep -o '<title>[^<]*'`. The deploy's smoke test does
    the same against the server.
  - SiteGround's bot challenge sometimes answers datacenter IPs (GitHub runners) with a 202. The smoke test
    treats that as a warning, not a failure.
- **`useScrollAnimation` must never be the only thing making content visible.** Consumers
  gate sections behind `opacity-0`, so an IntersectionObserver that doesn't fire means
  content is invisible *forever*, not just un-animated. The hook now starts visible when
  IO is unavailable and has a 1.5s failsafe timer. (IO does not fire at all inside the
  Claude Code browser pane, which is how this surfaced.)
- `dist/assets/main-*.js` is ~806 kB, one chunk. The blog (marked + articles) is lazy-loaded into its own chunk so other pages never download it; keep it that way when adding articles.
- **Analytics are env-gated.** `src/lib/analytics.ts` injects GA4 only when
  `VITE_GA4_ID` is set in `.env`. It's empty, so nothing is measured yet.
- **Only the retainer is priced.** The "Run and improve" row in `Engagements.tsx`
  publishes two tiers, Advisor EUR 1,200 and Operator EUR 2,400 a month (3-month minimum), for companies
  spending EUR 20K+ a month on ads; the FAQ pricing answer states the same. Lowered from EUR 2,400 / 5,000 on
  2026-11-28 (Rihards: "adjust these prices down to European prices, I'm not nearly well known"), about EUR 550
  per working day. A two-day Embedded tier
  (EUR 10,500) was published and withdrawn on 2026-11-21 until a first Operator client renews. Audits,
  projects, strategy and training stay priced by shape. Change figures only on Rihards' word, in both files.
- The homepage is ~12,900 px at 375 px wide. That's *longer* than the pre-rebuild
  page, but the composition inverted: ~44% offer where it used to be ~45% résumé.
- `synthwave-v1` (tag) and `archive/synthwave-v1` (branch) hold the pre-rebuild site
  at commit `99bf3b9`, including the 7.86 MB background music and the neon assets.
  `git worktree add ../zeila-synthwave-v1 synthwave-v1` to look at it.
