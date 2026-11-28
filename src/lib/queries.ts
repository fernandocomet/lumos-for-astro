// Types mirror /studio/schemaTypes. Every field is optional except where
// the query guarantees it, so empty content never breaks rendering.

export interface SanityImage {
  alt?: string | null;
  hotspot?: { x: number; y: number; width: number; height: number } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  asset?: {
    _id: string;
    metadata?: { dimensions?: { width: number; height: number } | null } | null;
  } | null;
}

export interface ContentBlock {
  text?: string | null;
  image?: SanityImage | null;
}

export interface Section {
  _key: string;
  title?: string | null;
  content?: string | null;
  tag?: string | null;
  image?: SanityImage | null;
}

export interface WorkLink {
  name?: string | null;
  slug?: string | null;
}

export interface Work extends WorkLink {
  _id: string;
  url?: string | null;
  year?: string | null;
  role?: string | null;
  about?: string | null;
  challenge?: ContentBlock | null;
  contribution?: ContentBlock | null;
  situation?: ContentBlock | null;
  task?: ContentBlock | null;
  action?: ContentBlock | null;
  result?: ContentBlock | null;
  reflection?: string | null;
  /** First (challenge) image, for list hover reveals. */
  image?: SanityImage | null;
}

export interface ServiceLink {
  heroTitle?: string | null;
  heroTag?: string | null;
  slug?: string | null;
  heroImage?: SanityImage | null;
}

export interface Service extends ServiceLink {
  _id: string;
  heroH2?: string | null;
  heroH3?: string | null;
  heroContent?: string | null;
  heroImage?: SanityImage | null;
  sections?: Section[] | null;
}

export type VibecodingTag = "Project" | "Writing" | "Skill";

export interface Vibecoding {
  _id: string;
  title?: string | null;
  tag?: VibecodingTag | null;
  tools?: string[] | null;
  description?: string | null;
  link?: string | null;
  date?: string | null;
}

const image = `{ alt, hotspot, crop, asset->{ _id, metadata { dimensions { width, height } } } }`;
const block = `{ text, image ${image} }`;

export const workListQuery = `*[_type == "work"] | order(year desc, name asc) {
  name, "slug": slug.current
}`;

export const worksQuery = `*[_type == "work"] | order(year desc, name asc) {
  _id, name, "slug": slug.current, url, year, role, about,
  challenge ${block}, contribution ${block}, situation ${block},
  task ${block}, action ${block}, result ${block},
  reflection, "image": challenge.image ${image}
}`;

export const serviceListQuery = `*[_type == "service"] | order(heroTitle asc) {
  heroTitle, heroTag, "slug": slug.current, heroImage ${image}
}`;

export const servicesQuery = `*[_type == "service"] | order(heroTitle asc) {
  _id, heroTitle, "slug": slug.current, heroH2, heroH3, heroTag, heroContent,
  heroImage ${image},
  sections[] { _key, title, content, tag, image ${image} }
}`;

/** Work images for placeholder use on the /components catalog. */
export const workImagesQuery = `*[_type == "work"] | order(year desc, name asc) {
  name,
  "images": [challenge.image, contribution.image, situation.image, task.image, action.image, result.image][defined(asset)] ${image}
}`;

export interface Faq {
  _id: string;
  question?: string | null;
  /** Plain text. Line breaks are kept; lines starting with "- " form a list. */
  answer?: string | null;
  order?: number | null;
}

export interface Testimonial {
  _id: string;
  quote?: string | null;
  name?: string | null;
  role?: string | null;
  company?: string | null;
  photo?: SanityImage | null;
  url?: string | null;
  order?: number | null;
}

export const faqsQuery = `*[_type == "faq"] | order(order asc) {
  _id, question, answer, order
}`;

export const testimonialsQuery = `*[_type == "testimonial"] | order(order asc) {
  _id, quote, name, role, company, url, order, photo ${image}
}`;

export const vibecodingQuery = `*[_type == "vibecoding"] | order(date desc) {
  _id, title, tag, tools, description, link, date
}`;
