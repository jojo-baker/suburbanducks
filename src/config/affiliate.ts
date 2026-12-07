// ============================================================================
// Affiliate links & shopping regions
// ----------------------------------------------------------------------------
// Every outbound product link goes through affiliate(), which adds the right
// tracking from environment variables (src/config/env.ts). No IDs live in the
// repo. Markdown posts link to /go/<product-slug>/, which uses the same codes.
//
// Awin: a store's links are wrapped in an Awin tracking link only when BOTH
// AWIN_PUBLISHER_ID and that store's AWIN_{ADVERTISER}_{COUNTRY} are set to
// numbers, so a programme that isn't approved yet (blank, "#", "pending") keeps
// its plain product link.
//
// Amazon links point at the visitor's local store: AU and NZ visitors go to
// amazon.com.au, everyone else to amazon.com. Pages are built with the US link
// and a small script in BaseLayout swaps to the AU link for AU/NZ visitors once
// it knows where they are (see REGION_SCRIPT below).
// ============================================================================
import { AMAZON_TAG_AU, AMAZON_TAG_US, AWIN_PUBLISHER_ID, awinVarName, env } from './env';

/** Amazon storefronts the site links to, keyed by region. */
export const AMAZON_STORES = {
  au: { origin: 'https://www.amazon.com.au', tag: AMAZON_TAG_AU },
  us: { origin: 'https://www.amazon.com', tag: AMAZON_TAG_US },
} as const;
export type AmazonRegion = keyof typeof AMAZON_STORES;

// Amazon: match the hostname, add tag=. The AU rule must come before the generic one.
const AMAZON_RULES: { test: RegExp; code: string }[] = [
  { test: /(^|\.)amazon\.com\.au$/i, code: AMAZON_TAG_AU },
  { test: /(^|\.)amazon\./i, code: AMAZON_TAG_US },
];

/**
 * Awin stores by hostname, for links that aren't from the product CSVs (e.g. a
 * hand-written link in a page). Products from data/affiliate-products/*.csv
 * don't need an entry here: their `store` and `region` columns name the variable.
 * Add a line when a new Awin programme approves you.
 */
const AWIN_HOSTS: { test: RegExp; advertiser: string; country: string }[] = [
  { test: /(^|\.)omlet\.us$/i, advertiser: 'Omlet', country: 'US' },
  { test: /(^|\.)omlet\.com\.au$/i, advertiser: 'Omlet', country: 'AU' },
];

const isAwinId = (v: string) => /^\d+$/.test(v);

function awinLink(url: URL, advertiser?: string, country?: string): string | null {
  if (!isAwinId(AWIN_PUBLISHER_ID)) return null;
  let name = advertiser && country ? awinVarName(advertiser, country) : '';
  if (!name || !isAwinId(env(name))) {
    const h = AWIN_HOSTS.find((h) => h.test.test(url.hostname));
    name = h ? awinVarName(h.advertiser, h.country) : '';
  }
  const mid = name ? env(name) : '';
  if (!isAwinId(mid)) return null;
  const q = new URLSearchParams({ awinmid: mid, awinaffid: AWIN_PUBLISHER_ID, ued: url.toString() });
  return `https://www.awin1.com/cread.php?${q}`;
}

/**
 * Add the right affiliate tracking for a product link: an Awin tracking link
 * where configured, otherwise the Amazon tag. `store` and `region` (from the
 * product CSV) pick the Awin variable; without them the hostname decides.
 * Unknown merchants are returned untouched, so other shops link out cleanly.
 */
export function affiliate(url: string, store?: string, region?: string): string {
  try {
    const u = new URL(url);
    const awin = awinLink(u, store, region);
    if (awin) return awin;
    const m = AMAZON_RULES.find((m) => m.test.test(u.hostname));
    if (m && m.code) u.searchParams.set('tag', m.code);
    return u.toString();
  } catch {
    return url;
  }
}

/** Amazon search link (affiliate-tagged) in the given region's store. */
export function amazonSearchUrl(query: string, region: AmazonRegion = 'us'): string {
  return affiliate(`${AMAZON_STORES[region].origin}/s?k=${encodeURIComponent(query)}`);
}

/** Amazon product-page link (affiliate-tagged) in the given region's store. */
export function amazonProductUrl(asin: string, region: AmazonRegion = 'us'): string {
  return affiliate(`${AMAZON_STORES[region].origin}/dp/${asin}`);
}

/**
 * Shopping regions. Each product offer in data/affiliate-products/*.csv has a
 * `region` code; add a region here (and countries to REGION_BY_COUNTRY) to
 * support another country. The first region is the default.
 */
export const REGIONS = [
  { code: 'us', name: 'United States', short: 'US', flag: '🇺🇸' },
  { code: 'au', name: 'Australia', short: 'AU', flag: '🇦🇺' },
] as const;
export type Region = (typeof REGIONS)[number]['code'];
/** Visitor country (ISO code) -> region. Countries not listed use the default region. */
export const REGION_BY_COUNTRY: Record<string, Region> = { AU: 'au', NZ: 'au' };

/**
 * Inline script for the end of BaseLayout's <body>: works out the visitor's
 * shopping region, then
 *   - points every link with data-href-<region> at that region's store,
 *   - swaps text of elements with data-text-<region> (region-specific titles),
 *   - swaps images with data-src-<region> (region-specific product photos),
 *   - sets <html data-region="..."> and fires a "sw:region" event, so pages
 *     (e.g. Flock Supplies) can filter to products sold in that region.
 *
 * The time zone gives an instant answer; Cloudflare's /cdn-cgi/trace (the
 * visitor's country by IP, available on any Cloudflare-hosted site) then
 * confirms it. The result is remembered for the rest of the visit. A region
 * the visitor picks on the page (window.swSetRegion) also applies site-wide.
 */
export const REGION_SCRIPT = `
(function () {
  var KEY = 'sw-region';
  var DEFAULT = ${JSON.stringify(REGIONS[0].code)};
  var BY_COUNTRY = ${JSON.stringify(REGION_BY_COUNTRY)};
  function apply(region) {
    document.documentElement.dataset.region = region;
    document.querySelectorAll('[data-href-' + region + ']').forEach(function (a) {
      a.href = a.getAttribute('data-href-' + region);
    });
    document.querySelectorAll('[data-text-' + region + ']').forEach(function (el) {
      el.textContent = el.getAttribute('data-text-' + region);
    });
    document.querySelectorAll('[data-src-' + region + ']').forEach(function (img) {
      img.src = img.getAttribute('data-src-' + region);
    });
    document.dispatchEvent(new CustomEvent('sw:region', { detail: region }));
  }
  window.swSetRegion = function (region, remember) {
    if (remember) { try { sessionStorage.setItem(KEY, region); sessionStorage.setItem(KEY + '-picked', '1'); } catch (e) {} }
    apply(region);
  };

  var saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch (e) {}
  if (saved) return apply(saved);

  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var guess = /^(Australia\\/|Pacific\\/(Auckland|Chatham)$|Antarctica\\/Macquarie$)/.test(tz) ? 'au' : DEFAULT;
  apply(guess);

  fetch('/cdn-cgi/trace')
    .then(function (r) { return r.ok ? r.text() : ''; })
    .catch(function () { return ''; })
    .then(function (t) {
      var m = t.match(/^loc=([A-Z]{2})$/m);
      var region = m ? (BY_COUNTRY[m[1]] || DEFAULT) : guess;
      var picked = null;
      try { picked = sessionStorage.getItem(KEY + '-picked'); } catch (e) {}
      if (picked) return;
      try { sessionStorage.setItem(KEY, region); } catch (e) {}
      if (region !== guess) apply(region);
    });
})();
`;
