import { describe, expect, it } from "vitest";
import { neighbors } from "../neighbors";

describe("neighbors", () => {
  const order = ["statline", "lora", "third"];

  it("gives the first item no previous", () => {
    expect(neighbors(order, "statline")).toEqual({
      previous: undefined,
      next: "lora",
    });
  });

  it("gives a middle item both sides", () => {
    expect(neighbors(order, "lora")).toEqual({
      previous: "statline",
      next: "third",
    });
  });

  it("gives the last item no next", () => {
    expect(neighbors(order, "third")).toEqual({
      previous: "lora",
      next: undefined,
    });
  });

  it("gives a lone item neither", () => {
    expect(neighbors(["lora"], "lora")).toEqual({
      previous: undefined,
      next: undefined,
    });
  });

  it("throws for an item that is not in the list", () => {
    expect(() => neighbors(order, "cudorms")).toThrow(/cudorms/);
  });

  it("names a missing object item with the describe function", () => {
    const items = [{ id: "statline" }];
    expect(() => neighbors(items, { id: "lora" }, ({ id }) => id)).toThrow(
      /^lora is not in the list$/,
    );
  });
});
