// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// SITE_BASE lets the same build serve from a sub-path: GitHub Pages serves this
// repo at https://r7rainz.github.io/gomux-frontend/, so the deploy sets
// SITE_BASE=/gomux-frontend.
const base = process.env.SITE_BASE ?? "/";

export default defineConfig({
    site: process.env.SITE_URL,
    base,
    integrations: [mdx()],
    devToolbar: { enabled: false },
    markdown: {
        shikiConfig: { theme: "github-dark-dimmed" },
    },
});
