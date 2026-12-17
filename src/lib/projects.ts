import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;
type FeaturedProject = Project & { data: { featured: number } };

const isFeatured = (project: Project): project is FeaturedProject =>
  project.data.featured !== undefined;

/** Featured case studies, ordered by their `featured` number. */
export async function getFeaturedProjects(): Promise<FeaturedProject[]> {
  const featured = (await getCollection("projects")).filter(isFeatured);
  const positions = featured.map(({ data }) => data.featured);
  if (new Set(positions).size !== positions.length) {
    throw new Error(
      `Two featured projects share a position: ${positions.join(", ")}`,
    );
  }
  return featured.sort((a, b) => a.data.featured - b.data.featured);
}

export const caseStudyPath = (project: Project) => `/projects/${project.id}`;
