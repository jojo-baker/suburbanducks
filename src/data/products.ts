// Product catalogue loader. SINGLE SOURCE OF TRUTH: data/affiliate-products/*.csv
// (one CSV per store and region, all with the same columns; see the README there).
//
// Rows are read at build time and merged into products: rows for the same item in
// different regions (same `slug`, or the same store + SKU, e.g. an Omlet coop sold
// on omlet.us and omlet.com.au) become ONE product with an offer per region. Pages
// render every offer's link; BaseLayout's region script points each card at the
// visitor's region.
//
// Offers marked in_stock=no are dropped; a product with no offers left is hidden.
import { affiliate, REGIONS, type Region } from '../config/affiliate';
const img = (url: string) => url;

/** Categories whose page lives at its own URL instead of /product-category/<slug>/. */
export const OWN_PAGE_CATEGORIES: Record<string, string> = {};

/** Where a product category's page lives. */
export const productCategoryHref = (slug: string) => OWN_PAGE_CATEGORIES[slug] ?? `/product-category/${slug}/`;

/** Product categories, in display order. */
export const productCategories = [
  { slug: 'duck-houses', name: 'Duck Houses', color: '#DCEBE7' },
  { slug: 'duck-runs', name: 'Runs & Fencing', color: '#E6EEDC' },
  { slug: 'pools-water', name: 'Pools & Water', color: '#D7E9EE' },
  { slug: 'feeders-waterers', name: 'Feeders & Waterers', color: '#E3EEF2' },
  { slug: 'feed-treats', name: 'Feed & Treats', color: '#F3ECE0' },
  { slug: 'ducklings', name: 'Brooders & Incubators', color: '#FBEBD5' },
  { slug: 'health', name: 'Health', color: '#F4E1DD' },
  { slug: 'accessories', name: 'Accessories', color: '#E9E6F2' },
] as const;

export type ProductCategorySlug = (typeof productCategories)[number]['slug'];
export type ProductCategory = (typeof productCategories)[number];

/** One store listing of a product in one region. */
export interface Offer {
  region: Region;
  store: string;
  sku: string;
  title: string;
  /** Affiliate-tagged outbound link. */
  url: string;
  image: string;
}

export interface Product {
  slug: string;
  /** Display name (US title when sold in the US, else the first region's). */
  name: string;
  brand: string;
  /** Store name (same across a product's offers). */
  store: string;
  category: ProductCategorySlug;
  subcategory: string;
  description: string;
  image: string;
  imageAlt?: string;
  color: string;
  short: string;
  /** Bird capacity as the store advertises it. */
  minBirds: number | null;
  maxBirds: number | null;
  capacityText: string;
  dimensions: string;
  footprintSqft: number | null;
  material: string;
  offers: Partial<Record<Region, Offer>>;
  /** Regions this product is sold in, in REGIONS order. */
  regions: Region[];
}

type Row = Record<string, string>;

/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, embedded newlines). */
function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  if (!header) return [];
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-|-$/g, '');
const int = (s: string) => (s && /^\d+$/.test(s) ? Number(s) : null);
const float = (s: string) => (s && !Number.isNaN(Number(s)) ? Number(s) : null);

const files = import.meta.glob('/data/affiliate-products/*.csv', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const regionCodes = REGIONS.map((r) => r.code) as readonly string[];
const categoryBySlug = new Map(productCategories.map((c) => [c.slug as string, c]));

// Stores whose SKUs are shared across regions, so their regional rows merge into one product.
const SHARED_SKU_STORES = new Set(['Omlet']);

const groups = new Map<string, Row[]>();
const knownSlugs = new Set<string>(); // every explicit slug, even if currently unavailable
for (const [path, text] of Object.entries(files)) {
  for (const r of parseCsv(text)) {
    if (r.slug) knownSlugs.add(r.slug);
    const region = r.region.toLowerCase();
    if (!regionCodes.includes(region)) continue; // a region the site doesn't serve yet
    if (!categoryBySlug.has(r.category)) throw new Error(`${path}: unknown category "${r.category}" for "${r.title}"`);
    if (r.in_stock === 'no') continue;
    const key = r.slug
      ? `slug:${r.slug}`
      : SHARED_SKU_STORES.has(r.store) && r.sku
        ? `sku:${r.store}:${r.sku}`
        : `row:${r.store}:${region}:${r.sku || r.title}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ ...r, region });
  }
}

const usedSlugs = new Set<string>();
function uniqueSlug(base: string): string {
  let s = base, n = 2;
  while (usedSlugs.has(s)) s = `${base}-${n++}`;
  usedSlugs.add(s);
  return s;
}

const built: Product[] = [];
// Explicit slugs first, so generated ones never steal them.
const ordered = [...groups.entries()].sort(([a], [b]) => Number(b.startsWith('slug:')) - Number(a.startsWith('slug:')));
for (const [, rows] of ordered) {
  rows.sort((a, b) => regionCodes.indexOf(a.region) - regionCodes.indexOf(b.region));
  const main = rows[0];
  const offers: Partial<Record<Region, Offer>> = {};
  for (const r of rows) {
    if (offers[r.region as Region]) continue;
    offers[r.region as Region] = {
      region: r.region as Region,
      store: r.store,
      sku: r.sku,
      title: r.title,
      url: affiliate(r.product_url, r.store, r.region),
      image: img(r.image_url),
    };
  }
  const cat = categoryBySlug.get(main.category)!;
  const pick = (k: string) => rows.find((r) => r[k])?.[k] ?? '';
  built.push({
    slug: uniqueSlug(main.slug || slugify(`${main.store} ${main.title}`)),
    name: main.title,
    brand: main.brand,
    store: main.store,
    category: cat.slug,
    subcategory: main.subcategory,
    description: pick('description'),
    image: img(pick('image_url')),
    color: cat.color,
    short: main.brand || main.store,
    minBirds: int(pick('min_birds')),
    maxBirds: int(pick('max_birds')),
    capacityText: pick('capacity_text'),
    dimensions: pick('dimensions'),
    footprintSqft: float(pick('footprint_sqft')),
    material: pick('material'),
    offers,
    regions: regionCodes.filter((c) => offers[c as Region]) as Region[],
  });
}
built.sort((a, b) => a.name.localeCompare(b.name));

/** Every product sold in at least one region (out-of-stock offers removed). */
export const products: Product[] = built;
export const allProducts = products;

/** Outbound link for a product in a region, falling back to its first region. */
export function productUrl(p: Product, region: Region = REGIONS[0].code): string {
  return (p.offers[region] ?? p.offers[p.regions[0]])!.url;
}

/**
 * Look up products by slug. Fails the build on a typo; a known product that is
 * currently unavailable everywhere is skipped.
 */
export function productsBySlugs(slugs: string[]): Product[] {
  return slugs.flatMap((s) => {
    const p = products.find((x) => x.slug === s);
    if (p) return [p];
    if (knownSlugs.has(s)) return [];
    throw new Error(`Unknown product slug "${s}" (check data/affiliate-products/*.csv)`);
  });
}

export function productsByCategory(slug: ProductCategorySlug): Product[] {
  return products.filter((p) => p.category === slug);
}

export function categoryName(slug: string): string {
  return productCategories.find((c) => c.slug === slug)?.name ?? slug;
}
