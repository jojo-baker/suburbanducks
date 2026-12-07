# Duck site: handoff brief for Claude Code

Written 7 December 2026 from a read-only review of `jojo-baker/suburban-flock` (commit `56f702b`, 1 Dec 2026).
Give this file to a fresh Claude Code session (or save it as `docs/HANDOFF.md` in the new repo) and it has everything it needs to start.

Working name: **Suburban Waddle**, domain **suburbanwaddle.com**. This is likely but not final, so confirm the name and buy the domain before any build work (see "Launch order" below).

---

## 1. What you're building

A sister site to suburbanflock.com (backyard chickens), aimed at people keeping a few ducks in a suburban backyard. Same owner (Jo), same business model:

- Helpful evergreen articles (breeds, health, feeding, housing, eggs, names).
- Free interactive tools and small games that earn links and repeat visits.
- Income from Google AdSense plus affiliate product links (Amazon US/AU, Omlet, Awin stores, coop sellers).
- Audience: **US first, Australia second.** US spelling and units (pounds first, then kg), US products by default, with AU visitors switched to AU stores automatically.

## 2. How the chicken site is built (the template)

| Area | What Suburban Flock does | Where |
|---|---|---|
| Framework | Astro 5, fully static, Tailwind CSS 4 (via `@tailwindcss/vite`), TypeScript | `astro.config.mjs`, `package.json` |
| Hosting | Cloudflare Pages, auto-deploys every push to `master`. Owner wants changes pushed straight to `master` after a clean build. | Cloudflare dashboard |
| Server bits | Two Cloudflare Pages Functions for the game leaderboards, backed by a D1 database bound as `DB` (tables create themselves) | `functions/api/scores.ts`, `functions/api/game-session.ts`, `src/lib/games/leaderboard-server.ts` |
| Articles | Markdown content collection, ~250 posts, Zod schema | `src/content/blog/*.md`, `src/content.config.ts` |
| Post template | One catch-all route renders every post with breadcrumbs, gear box, JSON-LD (BlogPosting, BreadcrumbList, FAQPage auto-built from `<details>`), FAQ accordion | `src/pages/[...slug].astro` |
| Layout / SEO shell | Title logic (drops " · Suburban Flock" when the title would pass ~65 chars), canonical, OG/Twitter tags, JSON-LD slot, `noindex` prop, GA4, AdSense, affiliate click tracking, region script | `src/layouts/BaseLayout.astro` |
| Structured data | `src/data/*.ts` files are the single source of truth: `breeds.ts` (Zod-validated breed facts), `foods.ts` ("can chickens eat" reference), `health.ts`, `names.ts`, `jokes.ts`, `memes.ts`, `games.ts` | `src/data/` |
| Products | One CSV per store and region, same columns, merged at build into products with a per-region offer | `data/affiliate-products/*.csv`, `src/data/products.ts` |
| Affiliate codes | All IDs come from env vars only, applied by `affiliate()`. Markdown posts link `/go/<product-slug>/`, which applies the codes. | `src/config/affiliate.ts`, `src/pages/go/` |
| Regions | Pages are built with US links; `REGION_SCRIPT` swaps links for AU/NZ visitors (time zone guess, confirmed with `/cdn-cgi/trace`) | `src/config/affiliate.ts` |
| Tools | Coop Size Calculator (space rules in `src/lib/coop-space.ts`, ~2,000 checks in `npm run test:coop`), Food Checker, Name Generator with build-time infographics, Joke generator, Meme Coop | `src/pages/*.astro`, `src/lib/` |
| Games | 7 original pixel-art canvas games (256x240, scaled), shared engine, original Web Audio music/SFX, shared top-10 leaderboard with light anti-cheat | `src/lib/games/`, `src/pages/chicken-games/`, `src/layouts/GamePage.astro` |
| Automation | GitHub Actions: Monday check of hand-kept product CSVs (dead ASIN → search link), Tuesday re-scrape of affiliate stores (refuses a CSV that shrinks >30%) | `.github/workflows/`, `scripts/` |
| Images | Source photos in `assets/*-sources/` (468 MB, not served), processed with `sharp` scripts into `public/` | `scripts/*-images.mjs` |
| Headers | HSTS, long cache for `/_astro/*`, 1-week cache for images, **`X-Robots-Tag: noindex` on `*.pages.dev`** so preview URLs never get indexed | `public/_headers` |
| Brand | "Modern Homestead": Young Serif headings, Hanken Grotesk body (self-hosted via Fontsource), cream `#fbfaf7`, ink `#1e1e1c`, gold `#edb345`, olive `#6b5c24`. Mascot "Phyllis" the hen in the logo. | `src/styles/global.css`, `public/wp-content/uploads/` |

## 3. Recommended approach: a fresh repo seeded from selected files

Don't fork or copy the whole chicken repo. It carries WordPress leftovers (`public/wp-content/` is 108 MB, including old theme exports), 65 legacy redirects that mean nothing on a new domain, 468 MB of chicken source photos and ~250 chicken posts. Start a clean Astro project and copy the parts below.

### Copy as-is (then rename "Suburban Flock" → new brand)
- `astro.config.mjs` (change `site`, keep the sitemap filter + `lastmod` logic)
- `tsconfig.json`, `package.json` scripts/deps (drop scripts you don't copy)
- `src/layouts/BaseLayout.astro`, `ProsePage.astro`, `GamePage.astro`
- `src/components/` (Nav, Footer, PromoBar, ArticleCard, ProductCard, CategoryPage, PageBanner, PlaceholderImage, ContactEmail, MemeShareButton, FoodReference)
- `src/pages/[...slug].astro`, `learn/`, `go/`, `product-category/`, `flock-supplies.astro` (rename the route, e.g. `/duck-supplies/`), `404.astro`, `about/privacy/terms/disclaimer.astro` (rewrite the text)
- `src/config/affiliate.ts` and `src/data/products.ts` (whole affiliate + region system)
- `src/lib/games/` engine files: `arcade.ts`, `pixel-font.ts`, `sfx.ts`, `shell.ts`, `scores.ts`, `rules.ts`, `leaderboard-server.ts`; plus `functions/api/`
- `src/lib/name-infographics.ts`, `meme-image.ts`, `responsive-images.ts`, `asset-version.ts`, `categories.ts`
- `public/_headers`, `public/robots.txt` (change sitemap URL), `public/ads.txt` (same publisher line works for both sites)
- `scripts/products-sync.mjs`, `scripts/affiliate/`, `scripts/lib/white-bg.mjs`, the `*-images.mjs` scripts, `.github/workflows/` (edit store lists), `.env.example`
- `data/affiliate-products/README.md` (column docs; start CSVs empty)

### Copy, then rework for ducks
- `src/content.config.ts`: new `CATEGORIES`, e.g. `Breeds`, `Duck Housing`, `Eggs`, `Health and Care`, `Feeding`, `Ducklings`, `Lifestyle`.
- `src/data/breeds.ts` → duck breed database. Keep the pattern (Zod-validated, one source of truth, "fix facts here, not in posts"). Swap chicken fields for duck ones: size class (bantam/call, light, medium, heavy), weight, eggs/year, egg color, noise level (calls are loud, Muscovies near silent), flying ability, broodiness, temperament, cold/heat hardiness, conservation status.
- `src/lib/coop-space.ts` → **duck house and run calculator**. Ducks need different rules from chickens: floor space instead of roosts (ducks don't perch), no nest boxes needed in the same way, plus water (a pool or tub) and wet-ground management. Research and source every number before coding, and write a matching test file like `scripts/test-coop-space.ts`.
- `src/data/foods.ts` + `/can-chickens-eat/` → "Can ducks eat …?" checker. High-volume, low-difficulty family of searches (bread, grapes, tomatoes, rice, oats, peas, lettuce…). Note duck-specific needs, e.g. niacin for ducklings and why bread is a poor food.
- `src/data/names.ts` + name generator → duck names (reuse the infographic generator; it keys on slugs ending in `chicken-names`, so change that to `duck-names`).
- `src/data/health.ts` → duck health topics (angel wing, bumblefoot, wet feather, niacin deficiency, egg binding, botulism, heat stress).
- Jokes and memes data → duck versions.
- Games: reuse the engine, make new **original** duck games (don't port the chicken games' art). Easy re-themes: a falling-egg catcher → "Pond Catch", a runner → ducklings crossing to the pond, a match-4 puzzle with duck breeds. Each game needs an entry in `games.ts`, `LEADERBOARD_GAMES` in `rules.ts` and a `Song` in `sfx.ts`.
- `src/styles/global.css`: new palette. Suggest keeping the same structure and font pairing (it's proven and fast) but shifting the accent from gold to a pond teal/green so the two sites look related but distinct. New mascot duck in the logo, favicon and social card.
- `BaseLayout.astro`: move the AdSense client ID into an env var (`PUBLIC_ADSENSE_CLIENT`) instead of hardcoding it, and update the `STORES` click-tracking list to the duck site's stores.

### Leave behind
- `public/wp-content/` (WordPress-era media and theme files), `public/_redirects` contents, `assets/` chicken photos, `docs/search-console-indexing-list.csv`, all blog posts, all chicken product CSV rows, Easy Coops DIY plans links (unless there's a duck house plan product).

## 4. Setup steps (in order)

1. **Name and domain.** Confirm the brand, then register the `.com` with auto-renew and registrar lock on. If you also want a `.com.au`, only register it while the ABN is active and keep it as a redirect, never the main domain (see lessons).
2. **Repo.** New private GitHub repo, e.g. `jojo-baker/suburban-waddle`, default branch `master` to match the chicken site's workflow.
3. **Scaffold.** `npm create astro@latest` (or copy `package.json` and run `npm install`), then copy the files in section 3. Get `npm run build` green with a home page, one category, two or three posts and the legal pages before anything else.
4. **Cloudflare Pages.** New Pages project linked to the repo. Build command `npm run build`, output `dist`. Add the custom domain (apex and `www`, redirect `www` → apex or the reverse, pick one and keep it).
5. **D1 database** for the game leaderboards: create one (e.g. `waddle-scores`) and bind it to the Pages project as `DB`. Test locally with `npx wrangler pages dev dist --d1 DB=local-test-db`.
6. **Environment variables** (Cloudflare → Settings → Environment variables, then redeploy): `PUBLIC_GA4_ID` (a **new** GA4 property, not the chicken one), `AMAZON_TAG_US`, `AMAZON_TAG_AU` (create new tracking IDs inside the same Associates accounts so duck sales are reported separately), `AWIN_PUBLISHER_ID` and any `AWIN_MID_*` for approved stores, Omlet ids, and `PUBLIC_ADSENSE_CLIENT` once you've made it an env var.
7. **Search Console and Bing** on day one: add a **Domain property** (DNS TXT record in Cloudflare), submit `/sitemap-index.xml`, then import into Bing Webmaster Tools.
8. **AdSense.** Same account and publisher ID, but add the new domain under Sites and request review. Don't apply with a near-empty site: wait until there are ~25-30 solid original articles plus About/Privacy/Contact. Same `ads.txt` line.
9. **Consent.** The chicken site has no consent banner. If the duck site gets UK/EU visitors, Google requires a certified consent message for personalised ads there; the free option is AdSense → Privacy & messaging → European regulations message. Turn it on before applying.
10. **Affiliates.** Amazon (US + AU) and Awin work immediately; apply to duck-relevant programmes (Omlet sells duck houses; check duck-specific feed and pool/brooder sellers). Add stores to `STORES` in `BaseLayout.astro` and to `.github/workflows/` as they're approved.
11. **Ubersuggest.** New project for the domain (US). Track the core keywords, add 2-3 duck competitors (find them with `competitors` once you have a few pages).

## 5. SEO lessons from Suburban Flock (read before publishing anything)

**What happened.** The site moved from suburbanflock.com.au to suburbanflock.com around Sep 2026 with 301 redirects, but the Search Console Change of Address was never completed. Nearly all of the `.com`'s external links (all 39 in the Links report) arrived through the `.com.au` redirect. The `.com.au` was later suspended (ABN cancelled, eligibility complaint) and stopped resolving around 26-29 Nov 2026. Over the same days, ~190 pages were rewritten or added in one batch (25-26 Nov) and 62 pages were noindexed then re-indexed. Impressions fell from ~1,550/day to ~30/day overnight on 26-27 Nov, average position ~12 → ~50, with indexing unchanged. The loss of the `.com.au` link equity is the leading explanation, and the mass content change is a likely second factor.

**Rules for the duck site**

1. **Launch on the final domain and never move it.** Every link and every ranking signal belongs to one domain from day one. No "temporary" domain, no `.pages.dev` links shared anywhere, no later migration.
2. **Own the domain safely.** Use a `.com` (no eligibility rules), auto-renew, registrar lock, and keep the registrant contact email current. If a `.com.au` is ever added, it only redirects, and its ABN/eligibility must stay current.
3. **Grow steadily, not in dumps.** Launch with a modest set of high-quality pages, then publish a few a week. Never rewrite or add dozens of pages in a single day on a young domain.
4. **No templated text.** Every article must be genuinely written for its topic. Before publishing a batch of similar pages (breeds, "can ducks eat"), run a sentence-overlap check so no 8+ word sentence repeats across articles. This was the fix for AdSense "low value content" on the chicken site.
5. **Don't toggle `noindex` on and off.** Decide before publishing whether a page is ready. Keep thin pages as drafts instead.
6. **Stable URLs.** Pick slugs carefully. Any later change needs a 301 in `public/_redirects` and a note to Jo.
7. **Build links deliberately.** A new domain starts with no authority. Good sources: a few natural links from suburbanflock.com where ducks genuinely fit (e.g. "chickens and ducks together", "duck vs chicken eggs"), the embeddable calculator idea, original data/infographics, and community answers. Not sitewide footer links between the two sites.
8. **Accuracy first.** The chicken site had several factual errors that needed fixing (egg colors, lifespans, diagnoses). Keep facts in the data files, cite sources while writing, and have a human check health advice.
9. **Watch it weekly.** Search Console from day one, Performance + Pages + Links. Watch for sudden drops after big changes and change one thing at a time.

## 6. Conventions to keep

- Internal links always use the trailing slash: `/duck-breeds/`.
- FAQs in posts: `<div class="faq-list">` containing `<details class="faq" name="faq"><summary>Question</summary>\n\nAnswer\n\n</details>`. These get the accordion styling and FAQPage JSON-LD automatically.
- Name lists: `<div class="name-chips"><span>Name</span>…</div>`; "Name – description" lists inside `<div class="named-list">`.
- Post frontmatter: `title`, `seoTitle` (≈50-60 chars), `description`, `excerpt`, `date`, `updated` (feeds dateModified and sitemap lastmod), `categories`, `products` (gear box product slugs), `heroImage`, `heroAlt`, `draft`, `noindex`.
- Every product link runs through `affiliate()`; Markdown uses `/go/<product-slug>/`. No IDs in the repo, only env vars.
- Always `npm run build` (and any tool tests) before pushing. Push to `master` once green.
- Commit messages end with the attribution lines the session provides; no model names in commits.

## 7. Suggested launch content (first 4-6 weeks)

Research volumes in Ubersuggest first and verify every fact. A sensible first wave:

- **Pillar pages:** Duck breeds (hub, powered by the breed database), Duck housing, Feeding ducks, Duck health, Duck eggs, Raising ducklings.
- **Tools:** Duck House & Run Size Calculator; "Can ducks eat…?" checker; Duck Name Generator.
- **Breeds:** Pekin, Khaki Campbell, Indian Runner, Cayuga, Rouen, Welsh Harlequin, Buff Orpington duck, Swedish, Call duck, Muscovy (note it's a different species from the mallard-derived breeds).
- **Evergreen how-tos:** ducks vs chickens, keeping ducks and chickens together, how many eggs do ducks lay, duck eggs vs chicken eggs, do ducks need a pond, how to keep a duck run from turning to mud, duck noise (neighbour-friendly breeds), can ducks fly.
- **Later:** games, memes and jokes, then the "can ducks eat X" long tail at a few pages a week.

## 8. Prompt to paste into the new Claude Code session

> Read `docs/HANDOFF.md`. We're building a new Astro + Tailwind site for backyard ducks on Cloudflare Pages, seeded from my chicken site `jojo-baker/suburban-flock` (read-only, don't change it). Start with section 4, steps 2-3: scaffold the repo, copy the files listed in section 3, rebrand to [final name], and get a clean build with the home page, legal pages and one sample post. Follow the SEO rules in section 5 strictly: no bulk content, no URL changes without redirects. Ask me before choosing the palette and mascot.
