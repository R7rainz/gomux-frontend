import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** The sidebar groups, in order. Each doc page names one in its frontmatter. */
export const docGroups = ["Start here", "Using gomux", "How it's built", "Coming later", "The project"] as const;

const docs = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(docGroups),
    /** Position inside its group. */
    order: z.number(),
    /** Set on pages that describe something not built yet. */
    status: z.enum(["review", "planned"]).optional(),
    statusNote: z.string().optional(),
  }),
});

export const collections = { docs };
