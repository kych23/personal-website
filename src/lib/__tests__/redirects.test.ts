import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RESUME_PDF } from "../site";

const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8")) as {
  redirects: { source: string; destination: string }[];
};

describe("the old résumé link", () => {
  it("leads to the résumé the site links to", () => {
    const old = redirects.find(
      ({ source }) => source === "/Kyle_Chu_Resume.pdf",
    );
    expect(old?.destination).toBe(RESUME_PDF);
    expect(existsSync(`public${RESUME_PDF}`)).toBe(true);
  });
});
