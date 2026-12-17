import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// One Markdown file per project. The front matter drives the project cards;
// the body becomes the case study.
const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        /** The card's one-line outcome. */
        outcome: z.string().min(1).max(200),
        stack: z.array(z.string().min(1)).min(1),
        /** Shown on featured cards; other projects leave it out. */
        year: z.number().int().min(2018).optional(),
        source: z.string().url(),
        /** Position among the featured case studies. */
        featured: z.number().int().positive().optional(),
        /** Position in the Other projects list. */
        listed: z.number().int().positive().optional(),
        /** The team line: its size and, where known, Kyle's part, e.g.
         *  "Team of 3". Omit for solo work. */
        team: z.string().min(1).optional(),
        /** Tagged "Prototype": built and working, but not proven in use. */
        prototype: z.boolean().default(false),
        /** The case study page; its body holds the sections. */
        caseStudy: z
          .object({
            /** The outcome line under the title. */
            outcome: z.string().min(1),
            role: z.string().min(1),
            when: z.string().min(1),
            stack: z.array(z.string().min(1)).min(1),
            poster: image().optional(),
            /** More links for the facts row, after Source and Poster. */
            links: z
              .array(
                z.object({
                  label: z.string().min(1),
                  href: z.string().url(),
                }),
              )
              .default([]),
            /** The page's meta description. */
            description: z.string().min(1).max(160),
          })
          .optional(),
        /** The case study's figure, shown small on the card once it exists. */
        artifact: z.object({ src: image(), alt: z.string().min(1) }).optional(),
      })
      .refine(
        ({ featured, listed }) =>
          (featured === undefined) !== (listed === undefined),
        {
          message:
            "Set exactly one of featured (case study) or listed (other project)",
          path: ["featured"],
        },
      )
      .refine(
        ({ featured, year }) => featured === undefined || year !== undefined,
        {
          message: "Featured projects need a year for the card's meta line",
          path: ["year"],
        },
      ),
});

// Months as "YYYY-MM": the page shows them as "JUN 2026".
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM");

// One YAML file per role; the file name is the role's anchor on the page.
const experience = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/experience" }),
  schema: z
    .object({
      company: z.string().min(1),
      title: z.string().min(1),
      start: month,
      /** Omit while the role is ongoing. */
      end: month.optional(),
      location: z.string().min(1),
      problem: z.string().min(1),
      built: z.string().min(1),
      /** Large RESULT figures. Only rows marked Verified in the PRD's fact
       *  ledger set `verified: true`; the rest stay unpublished. */
      figures: z
        .array(
          z.object({
            value: z.string().min(1),
            label: z.string().min(1),
            verified: z.boolean(),
          }),
        )
        .max(3)
        .default([]),
      /** Shown in the RESULT row when no figure is verified. */
      outcome: z.string().min(1),
      stack: z.array(z.string().min(1)).min(1),
    })
    .refine(({ start, end }) => end === undefined || end >= start, {
      message: "end is before start",
      path: ["end"],
    }),
});

// One YAML file per map pin, in pin order. Photos are files in src/assets
// (a wrong path fails the build); videos are compressed files in public/.
const places = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/places" }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      /** The one line under the place name. */
      line: z.string().min(1),
      order: z.number().int().positive(),
      /** [longitude, latitude] of the pin, at city level. */
      coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90),
      ]),
      media: z
        .array(
          z.discriminatedUnion("kind", [
            z.object({
              kind: z.literal("photo"),
              src: image(),
              alt: z.string().min(1),
              caption: z.string().min(1),
              /** A mono date stamp, only where the date is known. */
              date: z.string().min(1).optional(),
            }),
            z.object({
              kind: z.literal("video"),
              src: z.string().regex(/^\/videos\/[\w-]+\.mp4$/),
              poster: z.string().regex(/^\/videos\/[\w-]+-poster\.jpg$/),
              /** Read by screen readers in place of the video. */
              description: z.string().min(1),
              caption: z.string().min(1),
              date: z.string().min(1).optional(),
            }),
          ]),
        )
        .default([]),
    }),
});

export const collections = { projects, experience, places };
