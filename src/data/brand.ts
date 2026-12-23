/** Chapters of the brand page. Their order sets the numbers (01 to 08). */
export interface BrandChapter {
  id: string;
  title: string;
  /** Small picture in the side menu. */
  thumb: string;
  /** Sections inside the chapter: [label, id]. */
  items: [string, string][];
}

const cover = (name: string) => `/brand/images/covers/${name}-thumb.webp`;

export const BRAND_TAGLINE = "I design, build and explain the web.";
export const BRAND_CONTACT = "https://www.linkedin.com/in/fernandocomet/";

export const brandChapters: BrandChapter[] = [
  {
    id: "logo",
    title: "Logo",
    thumb: cover("logo"),
    items: [["Construction", "logo-construction"], ["Surfaces", "logo-surfaces"], ["Minimum size", "logo-size"], ["Misuse", "logo-misuse"]],
  },
  {
    id: "color",
    title: "Color",
    thumb: cover("color"),
    items: [["Palette", "color-palette"], ["Support colors", "color-support"], ["Proportion", "color-proportion"], ["Rules", "color-rules"]],
  },
  {
    id: "type",
    title: "Type",
    thumb: cover("type"),
    items: [["Families", "type-families"], ["Tester", "type-tester"], ["Scale", "type-scale"]],
  },
  {
    id: "imagery",
    title: "Imagery",
    thumb: cover("imagery"),
    items: [["Principles", "imagery-principles"], ["Photo grades", "imagery-grades"]],
  },
  {
    id: "interface",
    title: "Interface",
    thumb: cover("interface"),
    items: [["Buttons and links", "interface-buttons"], ["Project card", "interface-card"]],
  },
  {
    id: "voice",
    title: "Voice",
    thumb: cover("voice"),
    items: [["Key lines", "voice-lines"], ["Words", "voice-words"], ["Say this, not that", "voice-pairs"]],
  },
  { id: "applications", title: "Applications", thumb: cover("applications"), items: [] },
  { id: "kit", title: "Brand kit", thumb: cover("kit"), items: [] },
];

export const brandChapterNumber = (id: string) =>
  String(brandChapters.findIndex((c) => c.id === id) + 1).padStart(2, "0");
