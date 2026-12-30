/**
 * Single source for site links. Nav and Footer both read from here.
 * Social icons: Fernando's own set in src/assets/icons/social-fc/.
 */
import linkedin from "@/assets/icons/social-fc/white_linkedin.svg?raw";
import github from "@/assets/icons/social-fc/white_github.svg?raw";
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
  { label: "Consultancy", href: "/consultancy/" },
  { label: "Web & AI", href: "/services/" },
  { label: "Work", href: "/work/" },
  { label: "About", href: "/about/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Vibecoding", href: "/vibecoding/" },
  { label: "Brand", href: "/brand/" },
];

/** Icons are decorative; the link's aria-label is the only name. */
const decorative = (svg: string) =>
  svg
    .replace("<svg ", '<svg aria-hidden="true" focusable="false" width="20" height="20" ')
    .trim();

export const socialLinks: SocialItem[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/fernandocomet/", svg: decorative(linkedin) },
  { label: "GitHub", href: "https://github.com/fernandocomet", svg: decorative(github) },
  { label: "Webflow", href: "https://webflow.com/@fernando-comet", svg: decorative(webflow) },
  { label: "Medium", href: "https://fernandocomet.medium.com/", svg: decorative(medium) },
  { label: "X", href: "https://twitter.com/fernandocomet", svg: decorative(x) },
  { label: "Instagram", href: "https://www.instagram.com/fernandocomet/", svg: decorative(instagram) },
  { label: "Pinterest", href: "https://es.pinterest.com/fernandocomet/", svg: decorative(pinterest) },
];
