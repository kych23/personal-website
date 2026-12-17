import { describe, expect, it } from "vitest";
import { formatLastUpdated } from "../site";

describe("formatLastUpdated", () => {
  it("names the month and year", () => {
    expect(formatLastUpdated(new Date("2026-12-17T15:00:00Z"))).toEqual({
      label: "December 2026",
      datetime: "2026-12",
    });
  });

  it("reads the month in New York time, not UTC", () => {
    // 02:00 UTC on Feb 1 is still the evening of Jan 31 in New York.
    expect(formatLastUpdated(new Date("2027-02-01T02:00:00Z"))).toEqual({
      label: "January 2027",
      datetime: "2027-01",
    });
  });

  it("refuses an invalid date", () => {
    expect(() => formatLastUpdated(new Date("not a date"))).toThrow(
      "Last updated needs a valid date",
    );
  });
});
