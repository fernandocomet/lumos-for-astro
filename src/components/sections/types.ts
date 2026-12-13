import type { SanityImage } from "@/lib/queries.ts";

/** An image from Sanity, rendered with <SanityImage>. */
export interface SanityMedia {
  kind: "sanity";
  image?: SanityImage | null;
}

/** A local or public image, rendered with Lumos <Img>. */
export interface LocalMedia {
  kind: "local";
  src: ImageMetadata | string;
  /** Leave empty only for decorative images. */
  alt: string;
  width?: number;
  height?: number;
}

/** Either kind, so a section can take Sanity or local images. */
export type MediaImage = SanityMedia | LocalMedia;

/** Fixed aspect ratio. "natural" (or omitted) keeps the image's own ratio. */
export type MediaRatio = "natural" | "4/5" | "1/1" | "4/3" | "3/2" | "16/9";

/** How an image fills a fixed ratio: crop to fill, or show it whole. */
export type MediaFit = "cover" | "contain";

/** Image display options every image-rendering section accepts. */
export interface MediaDisplay {
  ratio?: MediaRatio;
  /** Only used with ratio. Defaults to "cover". */
  fit?: MediaFit;
  /** Focal point when cropping with ratio + cover (CSS object-position), e.g. "center 30%". Defaults to center. */
  imagePosition?: string;
  /** Opt-in surface colour behind images. Off by default. */
  imageBackground?: boolean;
}

export type HeadingLevel = "h1" | "h2" | "h3";

/** Item heading level one step below the section heading. */
export const childLevel = (level: HeadingLevel): "h2" | "h3" | "h4" =>
  level === "h1" ? "h2" : level === "h2" ? "h3" : "h4";

export interface SectionButton {
  label: string;
  href: string;
  /** Opens in a new tab with the accessible hint. */
  external?: boolean;
  /** Only one primary button per view. Defaults to secondary. */
  emphasis?: "primary" | "secondary";
}
