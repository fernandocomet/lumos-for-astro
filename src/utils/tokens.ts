/**
 * Reads design tokens straight from src/styles/base.css so the style guide
 * never holds copies. Light theme = the `:root, .theme-light…` block,
 * dark theme = the `.theme-dark…` block.
 */
import css from "@/styles/base.css?raw";

type Vars = Record<string, string>;

const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const source = stripComments(css);

/** Custom properties of the first rule whose selector list starts with `start`. */
function block(start: string): Vars {
  const rules = source.matchAll(/([^{}]+)\{([^{}]*)\}/g);
  for (const [, selector, body] of rules) {
    if (selector.trim().replace(/\s+/g, " ").startsWith(start)) {
      const vars: Vars = {};
      for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        vars[name] = value.trim().replace(/\s+/g, " ");
      }
      return vars;
    }
  }
  return {};
}

export const rootTokens = block(":root"); // first match is the plain `:root` token rule
const lightTheme = block(":root, .theme-light");
const darkTheme = block(".theme-dark, .theme-light .theme-invert");

/** Raw declared value, e.g. `var(--dark-900)`. */
export const raw = (name: string, theme: "light" | "dark" = "light") =>
  (theme === "dark" ? darkTheme[name] : lightTheme[name]) ?? rootTokens[name];

/** Follows var() chains to a final value, e.g. `#1a1814`. */
export function resolve(name: string, theme: "light" | "dark" = "light", depth = 0): string | undefined {
  const value = raw(name, theme);
  if (!value || depth > 10) return value;
  const only = value.match(/^var\((--[\w-]+)(?:,[^)]*)?\)$/);
  // Stop at tokens defined outside base.css (e.g. Astro's --font-* vars).
  return only && raw(only[1], theme) ? resolve(only[1], theme, depth + 1) : value;
}

/** Brand swatches: tokens declared with a literal hex in :root. */
export const swatches = Object.entries(rootTokens)
  .filter(([, v]) => /^#[0-9a-f]{3,8}$/i.test(v))
  .map(([name]) => name);

/** Theme color tokens (same names in light and dark). */
export const themeColors = Object.keys(lightTheme).filter(
  (n) => n in darkTheme && n !== "--background-skeleton",
);

export type Role = "text" | "surface" | "border" | "primary" | "secondary" | "link" | "accent";
export function roleOf(name: string): Role {
  if (name.startsWith("--button-2")) return "secondary";
  if (name.startsWith("--button")) return "primary";
  if (name.startsWith("--link")) return "link";
  if (name.includes("border")) return "border";
  if (name.includes("background")) return "surface";
  if (name.includes("accent")) return "accent";
  return "text";
}

/** min/max px pair behind a fluid clamp token, e.g. --h1 → [40, 56]. */
export const range = (name: string): [number, number] => [
  Number(rootTokens[`${name}-min`]),
  Number(rootTokens[`${name}-max`]),
];

/** Numeric value of a font weight that may point at another token. */
export const weight = (name: string) => resolve(name) ?? "";

/** rem → px string. */
export const toPx = (value: string | undefined) => {
  const m = value?.match(/^([\d.]+)rem$/);
  return m ? `${Math.round(Number(m[1]) * 16 * 100) / 100}px` : (value ?? "");
};

// WCAG contrast
const lum = (hex: string) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a?: string, b?: string): number | undefined {
  if (!a?.startsWith("#") || !b?.startsWith("#")) return undefined;
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
}
