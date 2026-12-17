import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;
export type FeaturedProject = Project & {
  data: { featured: number; year: number };
};
type ListedProject = Project & { data: { listed: number } };

const isFeatured = (project: Project): project is FeaturedProject =>
  project.data.featured !== undefined && project.data.year !== undefined;
const isListed = (project: Project): project is ListedProject =>
  project.data.listed !== undefined;

function assertUnique(positions: number[], what: string) {
  if (new Set(positions).size !== positions.length) {
    throw new Error(`Two ${what} share a position: ${positions.join(", ")}`);
  }
}

/** Featured case studies, ordered by their `featured` number. */
export async function getFeaturedProjects(): Promise<FeaturedProject[]> {
  const featured = (await getCollection("projects")).filter(isFeatured);
  assertUnique(
    featured.map(({ data }) => data.featured),
    "featured projects",
  );
  return featured.sort((a, b) => a.data.featured - b.data.featured);
}

/** The Other projects list, ordered by their `listed` number. */
export async function getOtherProjects(): Promise<ListedProject[]> {
  const listed = (await getCollection("projects")).filter(isListed);
  assertUnique(
    listed.map(({ data }) => data.listed),
    "other projects",
  );
  return listed.sort((a, b) => a.data.listed - b.data.listed);
}

export type CaseStudy = Project & {
  data: { caseStudy: NonNullable<Project["data"]["caseStudy"]> };
};

const hasCaseStudy = (
  project: FeaturedProject,
): project is FeaturedProject & CaseStudy =>
  project.data.caseStudy !== undefined;

/** Featured projects with a written case study, in Projects order. */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  return (await getFeaturedProjects()).filter(hasCaseStudy);
}

/** Made by `npm run og` into public/og/. */
export const ogImagePath = (project: Project) => `/og/${project.id}.png`;

export const caseStudyPath = (project: Project) => `/projects/${project.id}`;
