/**
 * Single source for site links. Nav and Footer both read from here.
 * Social icons: Fernando's own set in src/assets/icons/social-fc/.
 */
import linkedin from "@/assets/icons/social-fc/white_linkedin.svg?raw";
import webflow from "@/assets/icons/social-fc/white_webflow.svg?raw";
import medium from "@/assets/icons/social-fc/white_medium.svg?raw";
import x from "@/assets/icons/social-fc/white_twitter.svg?raw";
import instagram from "@/assets/icons/social-fc/white_instagram.svg?raw";
import pinterest from "@/assets/icons/social-fc/white_pinterest.svg?raw";

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialItem {
  label: string;
  href: string;
  /** Inline SVG markup, decorative (the link carries the label). */
  svg: string;
}

export const mainLinks: NavItem[] = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Vibecoding", href: "/vibecoding" },
];

/**
 * Make an exported icon theme-aware and decorative:
 * - drop XML prolog, comments, title/desc (the link label is the only name)
 * - drop ids (several inline copies would duplicate them)
 * - white fills follow the text color; dark cut-out glyphs follow the background
 */
const decorative = (svg: string) =>
  svg
    .replace(/<\?xml[^>]*\?>/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<desc>[\s\S]*?<\/desc>/, "")
    .replace(/\s(id|role)="[^"]*"/g, "")
    .replace(/\s(width|height)="\d+px"/g, "")
    .replace(/fill="#FFFFFF"/gi, 'fill="currentColor"')
    .replace(/fill="#0[0-9]0[0-9]0[0-9]"/gi, 'style="fill: var(--background)"')
    .replace(
      "<svg ",
      '<svg aria-hidden="true" focusable="false" width="20" height="20" ',
    )
    .trim();

export const socialLinks: SocialItem[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/fernandocomet/", svg: decorative(linkedin) },
  { label: "Webflow", href: "https://webflow.com/@fernando-comet", svg: decorative(webflow) },
  { label: "Medium", href: "https://fernandocomet.medium.com/", svg: decorative(medium) },
  { label: "X", href: "https://twitter.com/fernandocomet", svg: decorative(x) },
  { label: "Instagram", href: "https://www.instagram.com/fernandocomet/", svg: decorative(instagram) },
  { label: "Pinterest", href: "https://es.pinterest.com/fernandocomet/", svg: decorative(pinterest) },
];
