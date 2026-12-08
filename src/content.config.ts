import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SITE_NAME } from './config/site';

export const CATEGORIES = ['Breeds', 'Housing', 'Feeding', 'Health and Care', 'Eggs', 'Ducklings', 'Lifestyle'] as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    /** Optional shorter <title> tag (aim for ~50-60 chars incl. the brand suffix). Falls back to title. */
    seoTitle: z.string().optional(),
    /** Optional meta description. Falls back to excerpt. */
    description: z.string().optional(),
    date: z.coerce.date(),
    /** When the article was last substantially rewritten: dateModified in structured data and sitemap lastmod. */
    updated: z.coerce.date().optional(),
    author: z.string().default(SITE_NAME),
    categories: z.array(z.enum(CATEGORIES)).default([]),
    tags: z.array(z.string()).default([]),
    excerpt: z.string().default(''),
    readingTime: z.string().default('5 min'),
    /** Featured image: a name from src/assets/images/ (e.g. "posts/do-ducks-need-a-pond"). */
    heroImage: z.string().optional(),
    /** Alt text describing the featured image (falls back to the title). */
    heroAlt: z.string().optional(),
    /** Drafts are not built at all. Keep unfinished pages as drafts rather than publishing and noindexing them. */
    draft: z.boolean().default(false),
    /** Hide from search engines (noindex meta + left out of the sitemap). Decide before publishing; don't toggle. */
    noindex: z.boolean().default(false),
    /** Product slugs (the `slug` column in data/affiliate-products/*.csv) for the post's "Gear we recommend" box. */
    products: z.array(z.string()).optional(),
  }),
});

// Written breed profiles: src/content/breeds/<slug>.md, one per row of data/breeds.csv (same slug).
// Facts (weights, eggs, noise...) are NOT written here: the breed page shows them from the CSV.
const breeds = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/breeds' }),
  schema: z.object({
    seoTitle: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, breeds };
