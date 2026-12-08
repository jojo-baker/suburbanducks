# Suburban Waddle

Backyard duck site (working name). Astro 5 + Tailwind 4, fully static, hosted on Cloudflare Pages.
Sister site of Suburban Flock. Background, plan and SEO rules: [docs/HANDOFF.md](docs/HANDOFF.md).

## Run it

```bash
npm install
npm run dev      # http://localhost:4322
npm run build    # always build before pushing; Cloudflare deploys every push to main
```

## Where things live

| What | Where |
| --- | --- |
| Brand name, domain, contact email, shop name | `src/config/site.ts` (the only place to rename) |
| Affiliate / analytics / AdSense IDs | Cloudflare environment variables only, read in `src/config/env.ts`. Full list: `.env.example` |
| Affiliate link logic, US/AU region switching | `src/config/affiliate.ts` |
| Colours and fonts | `src/styles/global.css` |
| Duck breed facts | `data/breeds.csv` (single source; validated by `src/data/breeds.ts`). Every page and tool reads breed facts from it |
| Breed profiles | `src/content/breeds/<slug>.md` (written text only, no figures). Page: `/breeds/<slug>/` |
| Articles | `src/content/blog/*.md` (frontmatter in `src/content.config.ts`) |
| Products | `data/affiliate-products/*.csv` (one per store and region, same columns). Link in posts with `/go/<slug>/` |
| Images | `src/assets/images/` (see below) |
| Redirects | `public/_redirects` (any slug change needs a 301 here) |

## Images

Every image the site needs is listed in [docs/images.csv](docs/images.csv) with its file name,
folder, size and a ready-to-paste ChatGPT prompt. Save the PNG with the exact file name into the
listed folder under `src/assets/images/` and push: Astro resizes it and converts it to WebP at
build time. Until an image exists, the page shows a labelled placeholder, so nothing breaks.

## Products

Add rows to a CSV in `data/affiliate-products/` (e.g. `amazon-us.csv`, `amazon-au.csv`, or a new
`omlet-us.csv`). Columns: `store,region,sku,slug,title,brand,category,subcategory,product_url,image_url,min_birds,max_birds,capacity_text,dimensions,footprint_sqft,material,in_stock,notes,description`.
Rows with the same `slug` in different regions merge into one product with a link per region.
Categories are in `src/data/products.ts`. Use plain product URLs: affiliate codes are added at build.
