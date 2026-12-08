// Duck breed database. SINGLE SOURCE OF TRUTH: data/breeds.csv.
// Every page, tool and article that mentions a breed's facts (weight, eggs, noise, flying,
// conservation status...) reads them from here, so a correction in the CSV fixes the whole
// site. Fix facts in the CSV, not in articles. The CSV is validated on every build: a typo in
// a number or an unknown value fails the build instead of publishing a wrong page.
import { z } from 'astro/zod';
import csvText from '../../data/breeds.csv?raw';
import { parseCsv } from '../lib/csv';

const list = (s: string) => s.split('|').map((x) => x.trim()).filter(Boolean);
const num = z.coerce.number().positive();

const Breed = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    aliases: z.string().transform(list),
    species: z.string().min(1),
    apa_class: z.enum(['Bantam', 'Light', 'Medium', 'Heavy']),
    origin: z.string().min(1),
    drake_weight_lb: num,
    duck_weight_lb: num,
    eggs_per_year_min: z.coerce.number().int().nonnegative(),
    eggs_per_year_max: z.coerce.number().int().positive(),
    egg_color: z.string().min(1),
    egg_size: z.enum(['Small', 'Medium', 'Large', 'Extra large']),
    noise: z.string().min(1),
    flying: z.string().min(1),
    broodiness: z.string().min(1),
    temperament: z.string().min(1),
    foraging: z.enum(['Fair', 'Good', 'Very good', 'Excellent']),
    purpose: z.string().min(1),
    conservation_status: z.enum(['Critical', 'Threatened', 'Watch', 'Recovering', 'Not listed']),
    beginner_friendly: z.enum(['yes', 'no']).transform((v) => v === 'yes'),
    colors: z.string().transform(list),
    summary: z.string().min(20),
    sources: z.string().transform((s) => s.split(';').map((x) => x.trim()).filter(Boolean)),
  })
  .refine((b) => b.eggs_per_year_min <= b.eggs_per_year_max, { message: 'eggs_per_year_min is above eggs_per_year_max' });

export type Breed = z.infer<typeof Breed> & {
  /** Page URL. */
  href: string;
  /** Image name in src/assets/images/ (breeds/<slug>). */
  image: string;
  /** Formatted helpers. */
  eggsText: string;
  weightText: string;
};

const kg = (lb: number) => Math.round(lb * 0.4536 * 10) / 10;

export const breeds: Breed[] = parseCsv(csvText).map((row, i) => {
  const r = Breed.safeParse(row);
  if (!r.success) {
    throw new Error(`data/breeds.csv row ${i + 2} (${row.slug || '?'}): ${r.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')}`);
  }
  const b = r.data;
  return {
    ...b,
    href: `/breeds/${b.slug}/`,
    image: `breeds/${b.slug}`,
    eggsText: `${b.eggs_per_year_min}–${b.eggs_per_year_max}`,
    weightText: `${b.drake_weight_lb} lb (${kg(b.drake_weight_lb)} kg) drake, ${b.duck_weight_lb} lb (${kg(b.duck_weight_lb)} kg) duck`,
  };
});

const seen = new Set<string>();
for (const b of breeds) {
  if (seen.has(b.slug)) throw new Error(`data/breeds.csv: duplicate slug "${b.slug}"`);
  seen.add(b.slug);
}

export const breedBySlug = (slug: string) => breeds.find((b) => b.slug === slug);
export { kg };
