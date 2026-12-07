// ============================================================================
// Environment variables: the ONLY place IDs and codes enter the site
// ----------------------------------------------------------------------------
// Every affiliate, analytics and advertising ID is read from an environment
// variable at BUILD time. Nothing is hardcoded in the repo, so whoever owns the
// site only has to change the values in Cloudflare (Workers & Pages -> project ->
// Settings -> Variables and secrets), then redeploy. No code change needed.
//
//   Variable                    | What it is
//   ----------------------------|-----------------------------------------------
//   GA4_ID                      | Google Analytics 4 Measurement ID (G-XXXXXXX)
//   ADSENSE_CLIENT              | AdSense publisher id (ca-pub-XXXXXXXXXXXXXXXX)
//   AMAZON_TAG_US               | Amazon Associates tracking tag for amazon.com
//   AMAZON_TAG_AU               | Amazon Associates tracking tag for amazon.com.au
//   AWIN_PUBLISHER_ID           | Your Awin publisher id (top of the Awin dashboard)
//   AWIN_{ADVERTISER}_{COUNTRY} | Awin advertiser (merchant) id per store + country,
//                               | e.g. AWIN_OMLET_US, AWIN_OMLET_AU. ADVERTISER is the
//                               | product CSV's `store` column in capitals with spaces
//                               | and punctuation as _, COUNTRY is its `region` column.
//
// Unset or blank = that feature is simply off (no analytics, no ads, plain
// product links), so the site always builds.
// ============================================================================
import { loadEnv } from 'vite';

// process.env (Cloudflare's build environment) plus any local .env file.
const all: Record<string, string | undefined> = {
  ...loadEnv(import.meta.env.MODE ?? 'production', process.cwd(), ''),
  ...process.env,
};

/** A trimmed environment variable, or '' when unset. */
export function env(name: string): string {
  return String(all[name] ?? '').trim();
}

/** "Omlet" + "us" -> "AWIN_OMLET_US"; "Pet Supplies Plus" + "US" -> "AWIN_PET_SUPPLIES_PLUS_US". */
export function awinVarName(advertiser: string, country: string): string {
  const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `AWIN_${norm(advertiser)}_${norm(country)}`;
}

export const GA4_ID = env('GA4_ID');
/** Accepts "ca-pub-123…" or "pub-123…"; always returns the "ca-pub-…" form (or ''). */
export const ADSENSE_CLIENT = (() => {
  const v = env('ADSENSE_CLIENT');
  if (!v) return '';
  return v.startsWith('ca-') ? v : `ca-${v}`;
})();
export const AMAZON_TAG_US = env('AMAZON_TAG_US');
export const AMAZON_TAG_AU = env('AMAZON_TAG_AU');
export const AWIN_PUBLISHER_ID = env('AWIN_PUBLISHER_ID');
