/** Site name. Appended to every page title and used as `og:site_name`. */
export const SITE_NAME = "Fernando Comet";
/** Fallback meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  "Fernando Comet: communications, knowledge and research consultant, and Certified Webflow Expert building fast, accessible, AI-ready websites in Webflow and Astro.";
/** Canonical origin. Resolves canonical URLs, social images, and the sitemap. */
export const SITE_URL = "https://www.fernandocomet.com";
/** BCP 47 locale tag used to format dates and numbers. */
export const SITE_LOCALE = "en-US";

/** Google Search Console ownership token. Do not remove: Google re-checks it to keep the site verified. */
export const GOOGLE_SITE_VERIFICATION = "qldbdvyyCs9-BYIIF4K9X5xeLBXyZpPD8fgs4Eazzrk";
/** Default social image in public/, with its real size and alt text. */
export const OG_IMAGE = {
  src: "/opengraph.jpg",
  width: 1200,
  height: 630,
  alt: "Fernando Comet, Design Engineer",
};
/** Routes excluded from search and the sitemap. Surrounding slashes are ignored. */
export const NOINDEX_ROUTES: string[] = ["/404", "/components", "/example-components", "/style-guide"];
