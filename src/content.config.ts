import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// One Markdown file per project. The front matter drives the project cards;
// the body becomes the case study.
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      /** The card's one-line outcome. */
      outcome: z.string().min(1).max(200),
      stack: z.array(z.string().min(1)).min(1),
      year: z.number().int().min(2018),
      source: z.string().url(),
      /** Position among the featured case studies; omit for other projects. */
      featured: z.number().int().positive().optional(),
      /** The case study's figure, shown small on the card once it exists. */
      artifact: z.object({ src: image(), alt: z.string().min(1) }).optional(),
    }),
});

export const collections = { projects };
