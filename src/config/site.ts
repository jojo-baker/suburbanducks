// ============================================================================
// Brand & site settings: SINGLE SOURCE OF TRUTH
// ----------------------------------------------------------------------------
// The site name, domain and contact details live here and nowhere else. To
// rebrand, change these values (and `site` in astro.config.mjs reads SITE_URL
// from here too). Affiliate and analytics IDs are NOT here: they come from
// Cloudflare environment variables (see src/config/env.ts and .env.example).
// ============================================================================

/** Brand name, shown in the logo, titles, footer and structured data. */
export const SITE_NAME = 'Suburban Waddle';

/** Live domain, no trailing slash. Used for canonical URLs, the sitemap and social cards. */
export const SITE_URL = 'https://suburbanwaddle.com';

/** One-line tagline (footer, default meta description). */
export const SITE_TAGLINE = 'Friendly, practical advice for keeping happy backyard ducks in the suburbs.';

/** Default meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  'Your friendly guide to backyard ducks: breeds, housing, feeding, duck eggs and duckling care for suburban yards. No farm or pond required.';

/** Name of the mascot duck (logo, 404 page, callouts). */
export const MASCOT_NAME = 'Dot';

/**
 * Public contact address. Leave blank until the site's own mailbox exists: the
 * About and Privacy pages then show "use the contact details below" text instead
 * of an address. The address is obfuscated in the HTML (see ContactEmail.astro).
 */
export const CONTACT_EMAIL = '';

/** Name of the shop page (route below). */
export const SHOP_NAME = 'Duck Supplies';
export const SHOP_PATH = '/duck-supplies/';

/** Name of the articles hub. */
export const LEARN_NAME = 'The Pond';
