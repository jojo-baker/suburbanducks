// Site images, by file name. SINGLE SOURCE: src/assets/images/ (see docs/images.csv for the
// full list, sizes and ChatGPT prompts). Drop a PNG or JPG in that folder with the listed
// file name and it appears on the next build: Astro resizes it and converts it to WebP.
// Until then, pages show a labelled placeholder, so nothing breaks while images are missing.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/**/*.{png,jpg,jpeg,webp}', { eager: true });

const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  // "/src/assets/images/breeds/pekin.png" -> "breeds/pekin"
  const name = path.replace(/^\/src\/assets\/images\//, '').replace(/\.(png|jpe?g|webp)$/i, '');
  byName.set(name, mod.default);
}

/** The image called `name` (file name without extension, e.g. "hero-home" or "breeds/pekin"), if it exists yet. */
export function siteImage(name: string | undefined): ImageMetadata | undefined {
  return name ? byName.get(name) : undefined;
}

/** A JPEG/PNG copy at a fixed width, for social cards and icons. Returns its URL, or undefined if the image doesn't exist yet. */
export async function imageUrl(name: string | undefined, width: number, format: 'jpg' | 'png' | 'webp' = 'jpg'): Promise<string | undefined> {
  const src = siteImage(name);
  if (!src) return undefined;
  const img = await getImage({ src, width: Math.min(width, src.width), format });
  return img.src;
}
