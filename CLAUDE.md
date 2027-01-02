# zeila-digital-atlas — rihardszeila.com

Personal site for Rihards Zeila. Vite + React 18 + TypeScript + Tailwind + shadcn/ui.
Originally built in Lovable; development moved local 2026-09-08.

## Commands

```sh
npm run dev      # vite dev server, port 8080 (fixed in vite.config.ts)
npm run build    # -> dist/
npm run lint
```

## Cloud sessions

At claude.ai/code, pick the environment **websites** and this repository. The packages install by themselves at the start
(`.claude/hooks/cloud-setup.sh`). A merge to `main` publishes, the same as from the Mac.

- **Not there:** the owner's signed-in Chrome, anything under `~/` (the Obsidian vault, personal rules and skills) and the keys. A job
  that needs one of them belongs on the Mac: say so instead of working around it.
- **This repository is public.** Never commit a key, a personal rule or anything private.
- Push early: an idle cloud machine can be taken away with unpushed work on it.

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
- `/drama-ads` (added 2026-12-27, rebuilt the same day): the offer for AI drama ads, 1 to 6 minute films made from script to finished
  files. Regular prices EUR 690 / 1,490 / 2,490 / 3,900 a month, with a **launch price** of about half (EUR 345 / 690 / 1,190 / 1,990) until the first films have run as
  ads (the page only says "while I take on the first clients"), never a countdown or a crossed-out "was". Five more openings for any film EUR 149. The `compare` chart shows two studios' published
  prices with their date and sources: re-read their pages and change the date, rate and numbers together. It reads as a sales page with a story.
  His notes: start with why, and no walls of numbered or bulleted text, so pictures carry it (he asked for a visible list of what is included later that day).
  - **Order since 27 December** (he asked for a layout "proven to convert"): the film, the price and the button on the first screen, the site's
    own menu like every other page (he asked for it that day, after a version without one), one action on every button of the page ("Send me your link"), then the other films (`films`, a row that swipes on phones, so a new one costs no height), why, outcomes,
    steps, prices, the studio comparison, the `live` chart (moved below the prices on 29 December to keep them early), what is included, kinds, about, questions, a three-field form (`ContactForm short`). Keep the prices within the first nine phone screens.
  - Copy, prices and counts are in `pages/DramaAds.tsx`, preview tags in `vite.config.ts`, the picture is `public/og/drama-ads.jpg`.
  - "Helmet Hair" is the finished film for Motor Portraits (version seven). The web copies are in `public/video/drama/` (the film at 720p,
    five silent openings); the masters are in his Documents.
    "For Pillows" (`for-pillows.mp4`, 84 seconds, added 29 December in his pick, piano and violin) is the ad for this page itself; the words beside it keep the ending secret. "The proposal truck" (`proposal-truck.mp4`, 23 seconds, his pick on 30 December) is a canvas ad for Motor Portraits. "Next to Your Mother" (`next-to-your-mother.mp4`, 91 seconds, added 2 January 2027) is the cartoon for Fitosauna. The server lets browsers keep an mp4 for a year: when a film changes, raise `?v=` in its `src`. `LoopClip` plays the silent ones only while they are on screen.
  - Delivery is "under a week" (his word, 27 December; it was three weeks).
  - **No "you pay nothing" promise** and no guarantee of results (he took it off on 27 December: the product itself may be the problem).
  - No results are claimed until an ad has produced some, and the page never says that there are none ("don't say this on a sales page", 27 December). The `animated` and `kinds` pictures were drawn for the page (no client, no
    film); never name a film studio beside them. The `live` chart is a dated snapshot of Koriderm's Ad Library page (2 January 2027):
    re-read it and change the date together.
  - The ways in are "AI drama ads" in the site menu and `DramaBand` on the homepage, after the five offers. The form is `ContactForm` with `type="drama-ads"` (in `RZ_TYPES`),
    because `/apply` turns away anyone under EUR 10K a month.
- `/ad-engine-room` (2 January 2027, he kept the name that day): the founding page of Ad Engine Room, his AI ad system packed for other people's
  Claude or Codex. 20 places at EUR 390 plus VAT until 31 January, EUR 790 afterwards. **Live since that day but unlisted**, his choice: noindex
  (`noindex: true` in `vite.config.ts`), not in the menu, footer or sitemap. Everybody who has the link can open it.
  - No checkout: `ContactForm` with `type="ad-engine-room"` mails him, and he answers with an invoice.
  - The free part is the Angle Finder (`public/downloads`: zip, text to paste, guide). It is **made elsewhere**: its source is the private folder
    `~/Claude code repos/Ad Engine Room`, and `sh make.sh <this folder>` there packs it into `public/downloads`. Never edit the copies here.
  - The sign-up is `NewsletterSignup` with `source="angle-finder"`; the downloads show in its place as soon as Sender has the address.
  - **Examples and results** (he asked for them, the comparison tables and "a good, convincing, polished sales page" the same day) are in
    `src/content/ad-engine-room.ts`, with the source of every figure. His own store's figures are allowed on this page, under its alias only: pull
    them live before changing one, and change `Hero.tsx` and `CaseStudies.tsx` with them. Its best ads are older than the ad studio, so the
    page says they taught the system, never that it made them.
  - The ads for the Excel course, sofa covers, cleaning company and mugs were drawn with Muse Image 2 for businesses that don't exist, and the page
    says so. The Motor Portraits ads are finished ads from his ad studio. Pictures are in `src/assets/aer/`; a picture on this page is always an ad, never decoration.
  - Page, guide, preview tags and preview picture (`public/og/ad-engine-room.jpg`) repeat the price and the date. Agency prices carry the day they were read.
  - No promise of sales.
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
    `.callout` (grey, dark rule) / `.callout callout--cyan`, `.stat`, `.cards` > `.card`, `pre.flow`, `tr.hl` /
    `span.hl`. The article body is a white panel with #111 text (the diagrams are drawn on white and sit unframed on
    it); links and stats are #111, never cyan text on white.
  - **Link previews:** the `blogPreviews` plugin in `vite.config.ts` writes `dist/blog/<slug>/index.html`
    with each article's own tags, the same trick as `/retreats`. Images are `public/og/blog-<slug>.jpg`
    (1200×630, rendered from an HTML card with `scripts/shoot.mjs`).
  - **The print-on-demand stores are public in the build log since 2026-12-16** (Rihards: "add the POD stores to the
    build log and project count ... Put the main one apart, and the rest bundled together as one project, different
    niches for scaling and testing"). This replaced the 24 Oct "never hint at the shop" rule. The franchise-themed
    stores go by alias only (`_aliases` in `~/Claude code repos/Daily log/projects.json`: "sci-fi crew",
    "space-saga", "wizard-school" portrait store), never their real names, franchises, characters or houses; the
    other brands (Motor, Heritage, Furrealist, Rockstar, Freedom Factory) may be named. No money figures anywhere.
    Never "Garage" anything. Articles are untouched by this: `check-articles.mjs` still refuses shop hints in them.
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
  - Pages are a calm changelog: dated rows, cover screenshots, a status tag (dot plus word, never colour
    alone). A `## Next` checklist (`- [x]` / `- [ ]`) becomes `build.next` and renders as "N of M done" with a
    progress bar; an image line `![caption](/builds/<slug>/<file>.jpg)` inside a log entry becomes a captioned
    figure (the parser refuses images outside the project's own folder). The heatmap shows 12 months, 6 on phones.
  - `FORBIDDEN` in `src/lib/builds-core.ts` blocks the franchise stores' real names and domains, franchise words,
    "Garage", Star Maps (a separate, private product) and em dashes; portrait, canvas and poster pass, and so do the
    aliases (`wizard(?!-school)`). The sync refuses a file that has one and `node src/lib/builds-core.test.ts` (in the
    deploy) re-checks the copies. The sync drops `repo`/`repos` from the copies, because the raw Markdown ships in the
    JS bundle and the local folder names carry the real store names.
  - The POD stores are two public logs (2026-12-16): `sci-fi-portraits` (the main store, no `url`, its cover is a
    hand-made abstract card that `--shots` skips, as the live site shows the real name) and `niche-portrait-stores`
    (every other brand, cover from motorportraits.art). They are public twins of the private vault logs
    `starfleet.md` and `portrait-stores.md`; new entries go in both, rewritten alias-only for the public one.
  - The ad studio is a log of its own since 27 December 2026 (`ad-studio`, no `url`: never print its address, and never what an ad costs to
    make, as /drama-ads sells them; the `new-ad.jpg` screenshot has the prices painted out). It lives in the store repo, so its front
    matter has `paths`, and the sync counts only the changes that touched those files.
  - The homepage carries one section after Case studies, `components/builds/BuildingNow.tsx`: the three newest
    updates as the same screenshot cards the build log uses (`BuildCard` in `BuildParts.tsx`), lazy-loaded in its
    own chunk. Keep it to three.
  - The daily scheduled task `build-log-daily` (21:45) writes new entries in the vault, syncs, pushes, republishes the private "Build backlog" artifact and adds Notion idea rows.
- `/tools`, `/tools/invoices`, `/tools/video`: added 2026-12-23, the owner's list of internal tools. Plain files in
  `public/tools/`, outside the React app, so the public bundle never mentions them. **Unlisted**: noindex, not in the nav or
  sitemap. The two tool pages show an app in a full-screen frame, each on its own server: Invoices is
  `stonksms.lovable.app` (repo Invoices), the video tool is the store platform's own build of it on `garage-brands.netlify.app` (since 2026-12-25; no store
  serves it), which names this domain in its `frame-ancestors` (`netlify.toml` there). `/tools/video` is the tool's only address: never
  give anyone the server's, nor a store's `/admin/video`.
  `/tools/video/connect` (2026-12-24) is where Claude sends someone who adds the video tool as a connector: it frames the
  tool's approval page and passes `authorization_id` on, with no menu (staff open it too) and no `tools.js`, whose redirect to
  the login would lose the request; the page itself signs the tool in when this device is signed in, else the tool's own sign-in shows. The store
  platform's Supabase names this address (Site URL and authorization path), so moving the file breaks new sign-ins.
- **One sign-in for all of them** (2026-12-24, he asked: "unified login for me as admin in all portals", "remember the
  device", and one editor with the video tool only). `/tools/claude-os/login?to=<tool>` takes the email and password of the
  portrait stores' staff login; `desk.php` checks them with that Supabase project and keeps nothing of them. `DESK_EMAIL` is
  the owner and gets everything; any other staff member gets `/tools/video` and never sees the rest. A code by email is the
  owner's way in without the password. A device stays signed in for 90 days after its last use.
  - `tools.js` runs on the list and the framed tools: sends people without a sign-in to the login, shows staff only their
    tool, and signs the framed app in. The app asks for it by `postMessage`; `desk.php` (`pass`) then sends the app's server a
    request signed with `rz-desk/pass.pem` and gets a one-time token back. That key was made on the server and never left it;
    `{"do":"key"}` prints the public half, which is written into `staff-pass` in the store platform and `src/lib/tools-pass.ts`
    in Invoices. If `rz-desk/` is ever lost, a new key is made: put its public half in both.
  - **Forgot password** (2026-12-24): the login's "Forgot password?" (and every store's staff login, which links to
    `/tools/claude-os/login?forgot=1`) posts `forgot`; `desk.php` asks `staff-pass` (`app: "reset"`, signed like a pass) for a recovery
    link's token, which it gives only to an active member, and mails `/tools/password?token_hash=...` from this site with `rz_mail`.
    Same answer for every address; 10 asks an hour per visitor, 3 per address (`forgot` in `state.json`, hashed). `/tools/password`
    spends the token on Save with Supabase Auth's own `/verify` and `/user`, then signs in here. It sits outside `/tools/claude-os`
    because that folder's CSP allows no other server. Staff things are this site's, never a store's: no store sender or domain.
  - Devices are in `rz-desk/state.json`: `in` is the owner's (`posts.php` reads it), `staff` everyone else's. Never put a
    staff device in `in`.
  - To add a tool: a line in `tools/index.html` with its name in the login page's list, and, for a frame, a copy of
    `tools/invoices/index.html`, an entry in `DESK_PASS` and the two halves in the app (`tools-session.ts`, `staff-pass`).
- `/tools/claude-os` (added 2026-12-23, he chose to have it online): Desk, the page that runs on his Mac at
  `http://localhost:47620` (`~/Claude code repos/Desk`). `index.html` and `voice.js` here are **copies**; edit them in the Desk
  folder and run `cp index.html ../"Rihards Zeila"/public/tools/claude-os/ && cp voice.mjs ../"Rihards Zeila"/public/tools/claude-os/voice.js`.
  The page files are public and hold no data. The data goes through `public/api/desk.php`: the Mac uploads a signed copy every
  two minutes and takes back what he did online; he signs in as above (`DESK_EMAIL` in `desk.php` is
  rihards@marketingaskola.lv; the forms still mail `RZ_TO`). It is stored in `rz-desk/`
  above the web root. Never put session data in this repo or in `public/`. Test: `node tests/desk.test.mjs` (needs php).
- `/tools/posts`: Post Desk, where he writes, orders, approves and deletes the posts of his own accounts and of Mārketinga Skola. **It holds the posts
  itself since 2026-12-24** (he asked: "just build everything in the post desk; I think having notion just clutters the workflow more") and sends them
  to Zernio directly. Notion and the n8n packager and publishers are out of it. **No post text goes in this repo** (it is public).
  - **Storage:** `rz-desk/posts.json` above the web root, one file, with a copy from before the first change of each day (`posts-<day>.json`, a month of
    them). To bring one back: copy it over `posts.json` on the server. Uploaded pictures are in `rz-desk/media/`, served by `api/media.php/<name>`.
  - `public/api/_posts.php` does the work, `posts.php` is the page's endpoint, `mcp.php` the connector for Claude (list, read, create, edit, move, bring a
    picture, read the feedback; never approve, delete or publish, and never an approved post). It gives a LinkedIn post of Rihards's own a day only when its notes
    begin with `REVIEWER <date>: PASS`, or with `asked: true` when Rihards named the day (2 January 2027: ten posts nobody had read stood on the calendar).
    `public/tools/posts/`: `index.html` (the page), `core.js` (dates and order), `gate.js` (generated
    by `post-desk/make-gate.mjs` in the acquisition-md repo, don't edit it). Raise `?v=` in `index.html` when either script changes.
  - **Sending:** one Zernio post per network, scheduled at the moment he approves, at Riga time. A change to an approved post goes to Zernio with the save;
    taking back or deleting removes it there first, and is refused if Zernio does not confirm. A post is never made twice: each has its own
    `Idempotency-Key`, and one that Zernio never confirmed is not sent late by itself. X and Threads get the text split into a thread unless they have
    their own parts. Nothing runs on a schedule: an open page asks Zernio how the scheduled posts stand, and brings over a change that did not arrive.
    **One that failed or that Zernio stopped is sent again only by "Try again"**, never by a save or that check, as it may be out already. Zernio
    accepts a delete while it is already sending, so it is asked first, and taking back in the last minute is refused.
  - **Repurpose to X and Threads** (2026-12-29, he asked: after he has edited a post, not before): the button saves the post and opens Claude with the
    job typed in; he presses send. No model runs on this server and no rules are in this repo: they are in his private doc, read by the skill
    `repurpose-post` on the Mac. `adapted` on a post is the hash of the text its X and Threads versions were made from (for a short X post, notes
    `X OF <id>`, the text of that post), so the page can say when the text changed after them.
  - **Feedback** (2 January 2027, Rihards asked: "rewrite / adjust the posts with AI according to the feedback and save the changes in the system to learn from"):
    the box under each post. "Rewrite with Claude" and "Make a picture" save the words and open Claude with the job typed in, like the button above; the
    skills are `rewrite-post` and `post-picture` on the Mac. The address never carries the words. Each is kept in the post's `said`: `{ id, at, about, say, was, now }`,
    where `was` is the text or the pictures it was about and `now` what Claude made of it. An edit through the connector answers what was open, Rihards's own edits don't.
    What is said in a chat comes in with `save_feedback`.
    The weekly run on the Mac learns from `list_feedback`.
  - **Delete for good** (same day, also asked for): only from Deleted, with its uploaded pictures unless another post has them too, and refused while Zernio still has it.
    `thrown` in `posts.json` keeps the name, the first 200 characters and what was said, so that nobody suggests it again. The daily copies hold the rest for a month.
  - **A picture from Claude:** `upload_link` gives an address on `media.php` that takes one file, once, within 15 minutes (`rz-desk/uploads.json`, hashed).
  - **Keyword answers** (2026-12-24, Mārketinga Skola only; the old n8n Latvian publisher did this): a post with a `keyword` and a `guide` gets one Zernio
    comment automation per network once Zernio has the post, bound to it by `postId`, so it starts when the post goes out. Facebook and Instagram send a
    private message with a button; LinkedIn allows only a public reply. The words are `POSTS_ANSWER` in `_posts.php`. A text that says "Komentē X" without
    a keyword and guide cannot be approved. His own LinkedIn posts never ask for a comment, so the fields are refused for `me`.
  - **Keys:** the repo secret `ZERNIO_API_KEY` (Zernio, Settings, API keys). He copies it and runs
    `pbpaste | tr -d '[:space:]' | gh secret set ZERNIO_API_KEY && gh workflow run deploy.yml`. Never paste it in chat.
  - **The move from Notion** (`_import.php`) runs once, on the first visit, and takes over the year post's three Zernio drafts. Afterwards delete that file, its lines
    in `posts.php` and `index.html`, `tests/import.test.mjs`, `tests/fake-notion.mjs` and the `NOTION_TOKEN` secret with its lines in `deploy.yml`.
  - Try it here: `node tests/run-post-desk.mjs`, then http://localhost:8093/tools/posts (signed in, with a stand-in Zernio, so nothing is posted).
  - Tests: `node tests/post-desk.test.mjs` (core.js), `node tests/posts.test.mjs` (storage and Zernio), `node tests/connect.test.mjs` (the connector); all need php.
- `src/components/ui/` is stock shadcn — don't hand-edit, regenerate.

## Languages

**English only since 2026-11-21.** The Latvian `/lv` mirror (added 2026-09-29) was removed because
it read badly (Rihards). Latvian content belongs on marketingaskola.lv, not here.

- Old `/lv` URLs 301 to the English page in `public/.htaccess`, and `FromLatvian` in `App.tsx`
  does the same client-side. hreflang tags and the `/lv` sitemap entries are gone.
- `useLang()` in `src/i18n/lang.tsx` still returns `{ lang, t, to }` so every call site compiles:
  `t("English", "Latviski")` returns the English argument and `to(path)` returns the path. Drop the
  Latvian argument from a file when you next edit it; don't add new Latvian strings.
- The desktop nav collapses to the hamburger below `lg` (moved back from `xl` in the 2026-12-16 redesign).

## Colour

Rebuilt twice on 2026-12-16. The navy / paper / ink version of that morning drew "random colours" and the gradients
before it "not a fan of gradients" (Rihards). What replaced it is one black ground and one accent, set as tokens in
`src/index.css` (`:root`) and `brand.*` in `tailwind.config.ts`:

- Ground #060609, raised surface #0c0c12 (`bg-card`, `.panel`, `.frame`), hairlines #23232e (`border-border`) and
  #2a2a36 (`border-brand-edge`). Headings #fff, body #d4d4d4, muted #a3a3a3, kicker #b4b4c0.
- **Cyan #22d3ee is the one accent**, for emphasis and action both: the hero's second sentence, the 3px ring round the
  photo, the 48x2 rule under every section heading, the 2px top rule of the highlighted offer and the closing band,
  links and "→" links (`.more`, `.text-link`), the `.tag` ("Start here"), focus rings, the "live" status dot. There
  is no second accent: violet was tried and dropped the same day. No navy, amber, magenta or off-white sections.
- Primary button white with #060609 text (`.btn-primary`); secondary a 1px #525252 outline with white text
  (`.btn-secondary`). No gradients, no glows, no coloured shadows anywhere outside `/retreats` and `/work-with-me`.
- Photos and screenshots bring their own colour; the frame around them stays neutral.
- The one other hue is `--destructive` #f87171, for form errors only.
- `/blog/:slug` puts the article on a white panel inside the container, #111 text: its diagrams are drawn on white.
- `bg-sunken` survives in tailwind only because `.rt-theme` (/retreats) defines `--sunken`.
- Measured (WCAG): white on ground 20.2:1, body 13.7, kicker 9.9, muted 8.0 (7.7 on the raised surface), cyan 11.2
  (10.8 on the surface), ground on cyan 11.2, ground on white 20.2, #111 on white 18.9. Every text node on /, /about,
  /blog, an article, /builds, /builds/rentinriga, /apply and the 404 clears AA at 1440 and 390 (headless Chrome).
  The #525252 button outline is 2.6:1; the button's white label is what identifies it.

## Type system

Poppins only (300 to 800, one Google Fonts link in `index.html`), since 2026-12-16; Archivo and Orbitron are gone.
Base styles in `src/index.css` set every heading and paragraph, so most markup needs no type classes:

- h1/h2 Poppins 800, letter-spacing -0.03em, **sentence case**; h3 to h6 700. Body 400, 16px, #d4d4d4.
- `.kicker` — Poppins 300, 13px, uppercase, letter-spacing .5em, centred, #b4b4c0. The small label above a heading.
- `.h-section` (32/44px) and `.h-page` (38/56px) — centred section and page headings.
- `.lead` — the centred paragraph under a heading, max 640px. `.num` — the light, spaced "01 · Advisory" label.
- `SectionHeader` in `src/components/system.tsx` is the one header pattern: kicker, heading, cyan rule, lead. Use it
  for every section and page masthead; `FactsRow` (the number row between hairlines) and `CtaBand` (the closing
  band) live there too.

## Grid and spacing

One container for every page: Tailwind's `container`, reconfigured to max 1040px with 32px side padding. Sections
use `.section` (72px top on phones, 112px from `md`). Headers are centred; content is left-aligned on the shared
grid, so left edges line up page to page: two columns of numbered rows with hairline tops for offers and steps,
three columns of screenshot cards (`.frame`, 16:10) for the build log and the blog.

Shared parts beyond the header, also in `system.tsx` (added 2026-12-16, second pass, "not in a big grid"):

- `Rail` — the card carousel. Native CSS scroll-snap (no Embla), three cards at desktop, two on tablet, one with the
  next peeking on phones, round 44px prev/next buttons on the left and right edges of the cards, vertically centred and hidden at either end (Rihards, 2026-12-16), with the "1–3 of 11" count below. Case studies, /about's
  courses (6) and guest appearances (11) use it. Every card stays in the DOM and reachable by scrolling, so nothing
  depends on the buttons. Lists of three don't get a rail.
- `IconTile` — every icon on the site: lucide, 18px, stroke 1.5, cyan, in a 40px ring with a #2a2a36 hairline
  (`.icon-tile`). One size; inline checks in offer lists are the only smaller icon. `SubHead` is IconTile plus a
  left-aligned h3 and an optional count, the heading for a block inside a section.
- Body layouts vary on purpose so pages aren't header-plus-hairlines all the way down: icon cards (WhoFor), a
  numbered stepper (Process), a vertical line with cyan dots (Timeline, Education), chip rows (Tools), 5-step level
  bars (Languages, ILR scale), a sticky side panel beside the FAQ.
- The visited countries live once, in `regions` in `WorldMap.tsx`; the map, the region columns and the
  "N+ countries on 5 continents" heading all read it. The 110m atlas has no Singapore, so it carries a `dot`
  (a marker) instead of a shape; add `dot` for any other country the atlas lacks.

## Motion

Minimal since 2026-12-16: no entrance animation in the hero, no hover lift, no marquee.

- `useReveal()` — sections rise in on scroll; `useReveal("card")` per element. `.stagger` for tight rows.
- `useCountUp` — the hero and build-log numbers tick up when scrolled into view.
- Cards and screenshots only change colour or scale 1.02 on hover.

Everything is disabled under `prefers-reduced-motion: reduce`.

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

**Neon is gone** (2026-09-09, finished 2026-12-16). If a change starts adding `shadow-[0_0_Npx_...]` glows,
gradients or a second accent colour back, that is the thing that was removed on purpose.

## Hero composition

Centred, top to bottom: the 200px round photo (160px on phones) in a 3px cyan ring, the kicker "Rihards Zeila", the
h1 with its second sentence in cyan, one paragraph, the white primary and outlined secondary buttons, then
`FactsRow` with four facts between hairlines. The synthwave horizon, the hero grid and the free-standing cut-out
portrait were removed on 2026-12-16.

## Section graphics

No illustrations. The cyan schematics (`src/assets/gfx/`) went on 2026-12-16 as stock AI decoration. What carries
the eye instead is line work and icons from the system: `IconTile`, the timeline and stepper lines with cyan dots,
and the world map. Blog cards keep their line drawings
(`components/blog/drawings.tsx`, grey on the dark frame). If a graphic ever comes back, keep it abstract: a figurative
AI illustration reintroduces the credibility problem the AI headshot had.

## Backend

**No Lovable, no Supabase since 2026-11-28** (Rihards: "let's move completely away from lovable"). The forms post to
three PHP files in `public/api/`, which Vite copies into `dist/` and the deploy rsyncs to SiteGround (PHP 8.2):

- `contact.php` (contact form and /work-with-me), `apply.php` (/apply) mail Rihards at rihards.zeila@gmail.com through
  SiteGround's own `mail()`, from forms@rihardszeila.com with the visitor as Reply-To.
- `newsletter.php` adds the reader to the Sender group "Rihards Zeila (EN)" (`dN2qwz`) through the Sender API.
- `_rz.php` holds the shared validation and the Sender call; `.htaccess` refuses to serve anything under `api/_`.
- The secrets, `SENDER_API_TOKEN` and `ZERNIO_API_KEY` (Post Desk), are GitHub Actions secrets. The deploy writes them to `rz-secrets.json` in the
  folder above `public_html`, which the web cannot reach and rsync never touches. Rihards sets them with
  `gh secret set <NAME>` (it reads the value from stdin; never paste it in chat).
- Checks: `php tests/api.test.php` (validation and the Sender logic with a fake HTTP call). Local forms: `npm run api`
  (php -S on 8090) beside `npm run dev`, which proxies `/api`.
- The old Lovable Cloud project (Supabase `nxbphdutlskrslzbcknd`, Lovable project 8429d805) is no longer called by
  anything; delete it in Lovable once the new endpoints are live.

## Photography

The real brand photo, sourced from marketingaskola.lv (`/img/team/rihards-founder-brand.webp`),
then **mirrored** so he faces into the copy, and **background-keyed to transparency**.

| File | Renders at |
|---|---|
| `src/assets/rihards-portrait.webp` | Homepage hero and `/about`: a 600px square crop of the cyan-disc photo, shown round |
| `src/assets/rihards-about.webp` | `/work-with-me` and `/retreats` |
| `public/rihards-headshot.jpg` | JSON-LD `image` only — flattened onto navy, 1000x1000. Social scrapers render alpha as black, so this one must stay opaque. |
| `public/og-home.jpg` | `og:image` / `twitter:image` for every page without its own preview: a 1200x630 card (photo in the cyan ring, signature, kicker, the hero line, two facts) rendered with headless Chrome. Remake it when the hero line changes. |

**How the key was done, if it ever needs redoing:** the original background is a flat
`(2,13,28)`. Do *not* key on brightness — the subject's darkest neutrals reach `(14,14,14)`,
only ~18 units away, and a brightness key speckles holes through the shirt. Key on the blue
cast instead (`b - r > 9 and b < 70`), flood-filled inward from the frame edges so interior
dark pixels can't be reached. The `b < 70` guard is what protects the cyan disc.

Partner logos are WebP, downscaled to 600px wide (they render 36 to 44px tall). They are
mid-grey source art, displayed with `brightness-0 invert` so they read as white on the dark ground —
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
- `dist/assets/main-*.js` is ~590 kB, one chunk. The blog (marked + articles) is lazy-loaded into its own chunk so other pages never download it; keep it that way when adding articles.
- **Analytics are env-gated.** `src/lib/analytics.ts` injects GA4 only when
  `VITE_GA4_ID` is set in `.env`. It's empty, so nothing is measured yet.
- **The first automation is EUR 490** (Rihards, 2026-12-16), in `Engagements.tsx`, the FAQ and `ArticleCta.tsx`.
- **The retainer is priced too.** The "Run and improve" row in `Engagements.tsx`
  publishes two tiers, Advisor EUR 1,200 and Operator EUR 2,400 a month (3-month minimum), for companies
  spending EUR 20K+ a month on ads; the FAQ pricing answer states the same. Lowered from EUR 2,400 / 5,000 on
  2026-11-28 (Rihards: "adjust these prices down to European prices, I'm not nearly well known"), about EUR 550
  per working day. A two-day Embedded tier
  (EUR 10,500) was published and withdrawn on 2026-11-21 until a first Operator client renews. Audits,
  projects, strategy and training stay priced by shape. Change figures only on Rihards' word, in both files.
- The homepage is ~16,000 px at 390 px wide (10,500 at 1440) after the 2026-12-16 redesign; the offer still comes
  before the résumé.
- `synthwave-v1` (tag) and `archive/synthwave-v1` (branch) hold the pre-rebuild site
  at commit `99bf3b9`, including the 7.86 MB background music and the neon assets.
  `git worktree add ../zeila-synthwave-v1 synthwave-v1` to look at it.
