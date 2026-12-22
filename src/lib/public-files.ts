import { existsSync } from "node:fs";

/**
 * Photos are checked by image(), but videos and posters live in public/ and
 * are only strings in the content. Fail the build if one is missing.
 */
export function assertInPublic(owner: string, paths: string[]): void {
  for (const path of paths) {
    if (!existsSync(`public${path}`)) {
      throw new Error(`${owner} points at a missing file: ${path}`);
    }
  }
}
