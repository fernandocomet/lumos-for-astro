// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/consts.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

export default defineConfig({
  site: SITE_URL,
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    // Draft pages: served by `astro dev` only, never built or added to the sitemap.
    {
      name: "dev-only-draft-pages",
      hooks: {
        "astro:config:setup": ({ command, injectRoute }) => {
          if (command !== "dev") return;
          injectRoute({
            pattern: "/example-components",
            entrypoint: "./src/drafts/example-components.astro",
          });
        },
      },
    },
    sitemap({
      // The wheel's panel texts are pieces of /wheel/, not pages.
      filter: (page) =>
        !isNoindexRoute(new URL(page).pathname) && !page.includes("/wheel/panel/"),
    }),
  ],
  fonts: [
    {
      name: "Inter Tight",
      cssVariable: "--font-inter-tight",
      provider: fontProviders.local(),
      // Arial first: Astro generates a metric-matched (size-adjust / ascent / descent) fallback from it,
      // so the swap to the web font doesn't change line heights.
      fallbacks: ["Arial", "sans-serif"],
      options: {
        variants: [
          {
            // Subset (Latin + Latin-1) and trimmed to the weights in use: see assets-src/fonts/subset.mjs.
            weight: "600 700",
            style: "normal",
            src: ["./src/assets/fonts/inter-tight-variable.woff2"],
          },
        ],
      },
    },
    {
      name: "Figtree",
      cssVariable: "--font-figtree",
      provider: fontProviders.local(),
      fallbacks: ["Arial", "sans-serif"],
      options: {
        variants: [
          {
            weight: "400 700",
            style: "normal",
            src: ["./src/assets/fonts/figtree-variable.woff2"],
          },
        ],
      },
    },
  ],
  vite: { build: { cssTarget: "safari15.4" } },
});
