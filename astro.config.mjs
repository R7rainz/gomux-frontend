// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// SITE_BASE lets the same build serve from a sub-path, e.g. GitHub Pages at
// https://r7rainz.github.io/gomux/ needs SITE_BASE=/gomux.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.SITE_BASE ?? "/",
  integrations: [mdx()],
  devToolbar: { enabled: false },
  redirects: { "/docs": "/docs/introduction/" },
  markdown: {
    shikiConfig: { theme: "github-dark-dimmed" },
  },
});
