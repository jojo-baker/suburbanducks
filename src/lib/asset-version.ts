// Cache-busting for images that keep the same file name when they're replaced (breed, food
// and product images, article heroes). public/_headers lets browsers cache /images/* and
// /wp-content/* for a week, so a replaced picture could otherwise keep showing the old one.
// withVersion() adds ?v=<short hash of the file's contents>: new picture, new URL.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const PUBLIC = new URL('../../public/', import.meta.url);
const hashes = new Map<string, string>();

function hashOf(publicPath: string): string {
  const clean = publicPath.split('?')[0];
  if (!hashes.has(clean)) {
    const file = new URL(clean.replace(/^\//, ''), PUBLIC);
    hashes.set(clean, existsSync(file) ? createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8) : '');
  }
  return hashes.get(clean)!;
}

/**
 * url: the URL to version. source: the public file whose contents decide the version
 * (defaults to url; pass the original for generated copies such as /images/opt/...).
 * Remote URLs, and files that don't exist, are returned unchanged.
 */
export function withVersion(url: string | undefined, source: string | undefined = url): string | undefined {
  if (!url || !source || !url.startsWith('/') || !source.startsWith('/')) return url;
  const h = hashOf(source);
  if (!h) return url;
  return `${url}${url.includes('?') ? '&' : '?'}v=${h}`;
}

/** Same for a srcset string ("a.webp 480w, b.webp 960w"), versioned by one source file. */
export function srcsetWithVersion(srcset: string | undefined, source: string | undefined): string | undefined {
  if (!srcset || !source) return srcset;
  return srcset
    .split(',')
    .map((part) => {
      const [u, w] = part.trim().split(/\s+/);
      return `${withVersion(u, source)}${w ? ` ${w}` : ''}`;
    })
    .join(', ');
}
