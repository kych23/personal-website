// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://kylechu.dev",

  vite: {
    plugins: [
      tailwindcss(),
      {
        name: "isolate-astro-sync-cache",
        // Astro check and build start a temporary Vite server without
        // dependency discovery. Keep it from replacing astro dev's bundles.
        config(config) {
          if (
            config.server?.middlewareMode &&
            config.optimizeDeps?.noDiscovery
          ) {
            return { cacheDir: "node_modules/.vite-astro-sync" };
          }
        },
      },
    ],
  },

  integrations: [react(), mdx(), sitemap()],
});
