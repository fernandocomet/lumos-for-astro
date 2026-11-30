import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, OG_IMAGE } from "../consts.ts";
import { socialLinks } from "../data/navigation.ts";

const abs = (path: string) => new URL(path, SITE_URL).href;

export const PERSON_ID = abs("/#person");

/** Full Person definition. Output on Home and About. */
export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE_NAME,
  jobTitle: "Design Engineer",
  url: abs("/"),
  image: abs(OG_IMAGE.src),
  sameAs: socialLinks.map((l) => l.href),
};

/** Short reference to the Person, for provider/creator fields. */
export const personRef = { "@type": "Person", "@id": PERSON_ID, name: SITE_NAME, url: abs("/") };

export const website = {
  "@type": "WebSite",
  "@id": abs("/#website"),
  name: SITE_NAME,
  url: abs("/"),
  description: SITE_DESCRIPTION,
  publisher: { "@id": PERSON_ID },
};

export const service = (name: string, url: string, description?: string) => ({
  "@type": "Service",
  name,
  url: abs(url),
  ...(description && { description }),
  provider: personRef,
});

export const creativeWork = (name: string, url: string, year?: string | number | null, description?: string) => ({
  "@type": "CreativeWork",
  name,
  url: abs(url),
  ...(year && { dateCreated: String(year) }),
  ...(description && { description }),
  creator: personRef,
});
