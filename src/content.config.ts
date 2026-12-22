import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/** What every results chart has: a value axis that all its values fit on. */
const axis = {
  axisLabel: z.string().min(1),
  domain: z.tuple([z.number(), z.number()]),
  ticks: z.array(z.number()).min(2),
};

// A featured project's results chart: FIG. 1 of its breakdown, also drawn
// small on its card. Both read these numbers, so they can't disagree.
const chart = z
  .discriminatedUnion("kind", [
    /** One mark per method; the row marked `result` is Kyle's. */
    z.object({
      kind: z.literal("methods"),
      ...axis,
      rows: z
        .array(
          z.object({
            label: z.string().min(1),
            value: z.number(),
            result: z.boolean().default(false),
          }),
        )
        .refine((rows) => rows.filter(({ result }) => result).length === 1, {
          message: "Mark exactly one row as the result",
        }),
    }),
    /** A baseline and a result per row, with the gap between them. */
    z.object({
      kind: z.literal("pairs"),
      ...axis,
      baselineName: z.string().min(1),
      resultName: z.string().min(1),
      rows: z
        .array(
          z.object({
            label: z.string().min(1),
            baseline: z.number(),
            result: z.number(),
          }),
        )
        .min(1),
    }),
  ])
  .superRefine((data, context) => {
    const [min, max] = data.domain;
    const values =
      data.kind === "methods"
        ? data.rows.map(({ value }) => value)
        : data.rows.flatMap(({ baseline, result }) => [baseline, result]);
    if (min >= max) {
      context.addIssue({ code: "custom", message: "The domain is empty" });
    }
    for (const value of [...data.ticks, ...values]) {
      if (value < min || value > max) {
        context.addIssue({
          code: "custom",
          message: `${value} is outside the domain [${min}, ${max}]`,
        });
      }
    }
  });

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
            /** Shown under the facts row. */
            poster: z
              .object({
                src: image(),
                alt: z.string().min(1),
                caption: z.string().min(1),
              })
              .optional(),
            /** More links for the facts row, after GitHub. */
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
        /** Shown on the card and as FIG. 1 of the breakdown. */
        chart: chart.optional(),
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
  schema: ({ image }) =>
    z
      .object({
        logo: image(),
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

// Videos are compressed into public/videos/ by npm run media.
const VIDEO_SRC = /^\/videos\/[\w-]+\.mp4$/;
const VIDEO_POSTER = /^\/videos\/[\w-]+-poster\.jpg$/;
const video = {
  src: z.string().regex(VIDEO_SRC),
  poster: z.string().regex(VIDEO_POSTER),
  /** Read by screen readers in place of the video. */
  description: z.string().min(1),
};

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
              ...video,
              caption: z.string().min(1),
              date: z.string().min(1).optional(),
            }),
          ]),
        )
        .default([]),
    }),
});

// One YAML file per hobby card on About, in grid order (exactly six: the
// bento layout fills three rows only with six cards).
const hobbies = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/hobbies" }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      /** The one line under the name, about 8–12 words. */
      line: z.string().min(1),
      /** A bootstrap-icons name for the forest icon tile. */
      icon: z.enum([
        "pc-display",
        "controller",
        "flag-fill",
        "dribbble",
        "egg-fried",
        "fork-knife",
      ]),
      order: z.number().int().positive(),
      /** The short paragraph shown when the card is open. */
      paragraph: z.string().min(1),
      photos: z
        .array(z.object({ src: image(), alt: z.string().min(1) }))
        .max(3)
        .default([]),
      video: z.object(video).optional(),
    }),
});

export const collections = { projects, experience, places, hobbies };
