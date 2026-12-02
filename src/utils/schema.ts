import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, OG_IMAGE } from "../consts.ts";
import { socialLinks } from "../data/navigation.ts";

const abs = (path: string) => new URL(path, SITE_URL).href;

export const PERSON_ID = abs("/#person");

export const WEBSITE_ID = abs("/#website");

/** Full Person definition. Output once, on Home. Every other page references PERSON_ID. */
export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE_NAME,
  jobTitle: "Design Engineer",
  url: abs("/"),
  image: abs(OG_IMAGE.src),
  sameAs: socialLinks.map((l) => l.href),
};

/** References to the single Person and WebSite nodes. */
export const personRef = { "@id": PERSON_ID };
export const websiteRef = { "@id": WEBSITE_ID };

export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: abs("/"),
  description: SITE_DESCRIPTION,
  publisher: personRef,
};

export const service = (name: string, url: string, description?: string) => ({
  "@type": "Service",
  name,
  url: abs(url),
  ...(description && { description }),
  provider: personRef,
});

/** FAQPage from the same items the FAQ accordion shows (same filter: question and answer both set).
 *  Answers stay plain text: line breaks kept, trailing spaces and extra blank lines trimmed. */
export const faqPage = (items: { question?: string | null; answer?: string | null }[]) => ({
  "@type": "FAQPage",
  mainEntity: items
    .filter((f) => f.question && f.answer)
    .map((f) => ({
      "@type": "Question",
      name: f.question!.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer!.split(/\r?\n/).map((l) => l.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim(),
      },
    })),
});

/** ItemList for a CollectionPage, in on-screen order. */
export const itemList = (items: Record<string, unknown>[]) => ({
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
});

/** Same filters as WorksCollection, ServicesGrid and ProjectsGrid, so the list matches the page. */
export const workItems = (works: { name?: string | null; slug?: string | null; year?: string | null }[]) =>
  works.filter((w) => w.slug && w.name).map((w) => creativeWork(w.name!, `/work/${w.slug}/`, w.year));

export const serviceItems = (services: { heroTitle?: string | null; slug?: string | null }[]) =>
  services.filter((s) => s.slug && s.heroTitle).map((s) => service(s.heroTitle!, `/services/${s.slug}/`));

export const vibecodingItems = (
  entries: { title?: string | null; link?: string | null; description?: string | null; date?: string | null; tag?: string | null }[],
) =>
  entries.filter((e) => e.title).map((e) => ({
    "@type": "CreativeWork",
    name: e.title!,
    ...(e.link && { url: e.link }),
    ...(e.description && { description: e.description }),
    ...(e.date && { datePublished: e.date.slice(0, 10) }),
    ...(e.tag && { genre: e.tag }),
    creator: personRef,
  }));

/** BreadcrumbList from [name, path] pairs, starting at Home. */
export const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: abs(path),
  })),
});

export const creativeWork = (name: string, url: string, year?: string | number | null, description?: string) => ({
  "@type": "CreativeWork",
  name,
  url: abs(url),
  ...(year && { dateCreated: String(year) }),
  ...(description && { description }),
  creator: personRef,
});
