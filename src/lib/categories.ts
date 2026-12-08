import { CATEGORIES } from '../content.config';

// Background accent colour per category (card placeholders).
export const categoryColor: Record<string, string> = {
  Breeds: '#E7F0EE',
  Housing: '#F3ECE0',
  Feeding: '#E4ECDC',
  'Health and Care': '#F4E1DD',
  Eggs: '#FBEBD5',
  Ducklings: '#FFF3C9',
  Lifestyle: '#E9E6F2',
};

// Filter chips on the Learn page: "All" first.
export const blogCategories = ['All', ...CATEGORIES] as const;

// URL slug per category (used in /learn/?category=<slug>).
export const categorySlug: Record<string, string> = {
  Breeds: 'breeds',
  Housing: 'housing',
  Feeding: 'feeding',
  'Health and Care': 'health-and-care',
  Eggs: 'eggs',
  Ducklings: 'ducklings',
  Lifestyle: 'lifestyle',
};

// Categories with their own main ("hub") page. Add one here when its hub launches (e.g. the
// breed directory at /duck-breeds/); the Learn page then shows a banner to it and post
// breadcrumbs include it.
export const categoryHub: Record<string, { href: string; title: string; text: string; cta: string }> = {
  Breeds: {
    href: '/breeds/',
    title: 'Compare every breed side by side',
    text: 'Size, eggs per year, egg color, noise and temperament for each breed, with filters to find ducks that suit your yard.',
    cta: 'Open the breed directory',
  },
};

export const categoryHref = (name: string) => `/learn/?category=${categorySlug[name]}`;
export const categoryMainHref = (name: string): string | undefined => categoryHub[name]?.href;

export { CATEGORIES };
