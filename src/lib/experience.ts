import { getCollection, type CollectionEntry } from "astro:content";

export type Role = CollectionEntry<"experience">;
type Figure = Role["data"]["figures"][number];

/** Every role, newest first by start month. */
export async function getExperience(): Promise<Role[]> {
  const roles = await getCollection("experience");
  // "YYYY-MM" strings sort the same as the months they name.
  return roles.sort((a, b) => b.data.start.localeCompare(a.data.start));
}

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function parseMonth(value: string) {
  const [year, month] = value.split("-");
  return { year, month: MONTHS[Number(month) - 1] };
}

/** "JUN–AUG 2026", "OCT 2023–MAY 2025" or "MAR 2024–PRESENT". */
export function formatDates({ start, end }: Role["data"]): string {
  const from = parseMonth(start);
  if (end === undefined) return `${from.month} ${from.year}–PRESENT`;
  const to = parseMonth(end);
  if (from.year === to.year) return `${from.month}–${to.month} ${to.year}`;
  return `${from.month} ${from.year}–${to.month} ${to.year}`;
}

/** The RESULT row: verified figures, or the outcome sentence if none are. */
export type Result =
  { kind: "figures"; figures: Figure[] } | { kind: "outcome"; text: string };

export function resultFor({ figures, outcome }: Role["data"]): Result {
  const verified = figures.filter((figure) => figure.verified);
  return verified.length > 0
    ? { kind: "figures", figures: verified }
    : { kind: "outcome", text: outcome };
}
