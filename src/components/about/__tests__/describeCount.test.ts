import { describe, expect, it } from "vitest";
import type { GalleryItem } from "../Gallery";
import { describeCount } from "../PlacesMap";

const photo = { kind: "photo" } as GalleryItem;
const video = { kind: "video" } as GalleryItem;

describe("describeCount", () => {
  it("counts photos", () => {
    expect(describeCount([photo, photo, photo, photo])).toBe("4 photos");
  });
  it("uses the singular for one", () => {
    expect(describeCount([photo])).toBe("1 photo");
    expect(describeCount([video])).toBe("1 video");
  });
  it("joins photos and videos", () => {
    expect(describeCount([photo, video, photo])).toBe("2 photos and 1 video");
  });
  it("says when there is nothing to open", () => {
    expect(describeCount([])).toBe("no photos");
  });
});
