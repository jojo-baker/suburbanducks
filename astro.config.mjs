// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
import { SITE_URL } from './src/config/site.ts';

// Blog posts marked `noindex: true` (or drafts) are left out of the sitemap.
const BLOG_DIR = new URL('./src/content/blog/', import.meta.url);
const noindexPaths = new Set(
  readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .filter((f) => /^(noindex|draft):\s*true\s*$/m.test(readFileSync(new URL(f, BLOG_DIR), 'utf8').split('---')[1] || ''))
    .map((f) => `/${f.replace(/\.md$/, '')}/`),
);

// Last-modified date per blog post for the sitemap (its `updated` date, else `date`), so
// Google can see which pages changed and recrawl those first. Other pages get no lastmod.
const lastmod = new Map(
  readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const fm = readFileSync(new URL(f, BLOG_DIR), 'utf8').split('---')[1] || '';
      const d = (fm.match(/^updated:\s*(\S+)/m) || fm.match(/^date:\s*(\S+)/m) || [])[1];
      return [`/${f.replace(/\.md$/, '')}/`, d ? new Date(d).toISOString() : undefined];
    })
    .filter(([, d]) => d),
);

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  integrations: [
    sitemap({
      // Outbound redirects under /go/ are noindex, so keep them out of the sitemap.
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/go/') &&
        !noindexPaths.has(new URL(page).pathname),
      serialize: (item) => {
        const d = lastmod.get(new URL(item.url).pathname);
        return d ? { ...item, lastmod: d } : item;
      },
    }),
  ],
  // Dev + preview server port (4321 is often taken by another local site).
  server: { port: 4322 },
  preview: { port: 4322 },
  vite: {
    plugins: [tailwindcss()],
  },
});
