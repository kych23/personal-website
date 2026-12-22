import { describe, expect, it } from "vitest";
import { computeLayout, type Slot } from "../bento";

/** The grid as rows of card indices, for reading a layout at a glance. */
function draw(slots: Slot[], columns: number): number[][] {
  const rows = Math.max(...slots.map((s) => s.row + s.rowSpan - 1));
  const grid = Array.from({ length: rows }, () =>
    Array<number>(columns).fill(-1),
  );
  slots.forEach((slot, card) => {
    for (let r = slot.row; r < slot.row + slot.rowSpan; r++) {
      for (let c = slot.column; c < slot.column + slot.columnSpan; c++) {
        expect(grid[r - 1][c - 1], `card ${card} overlaps`).toBe(-1);
        grid[r - 1][c - 1] = card;
      }
    }
  });
  return grid;
}

describe("computeLayout on three columns", () => {
  it("lays the six cards out in two rows when none is open", () => {
    expect(draw(computeLayout(null), 3)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
  });

  // Expected grids worked out by hand from the PRD rule: the open card grows
  // to 2×2 from its own row, rightward from the left column and leftward from
  // the middle or right, and the others fill the free cells in order.
  const cases: [number, number[][]][] = [
    [
      0,
      [
        [0, 0, 1],
        [0, 0, 2],
        [3, 4, 5],
      ],
    ],
    [
      1,
      [
        [1, 1, 0],
        [1, 1, 2],
        [3, 4, 5],
      ],
    ],
    [
      2,
      [
        [0, 2, 2],
        [1, 2, 2],
        [3, 4, 5],
      ],
    ],
    [
      3,
      [
        [0, 1, 2],
        [3, 3, 4],
        [3, 3, 5],
      ],
    ],
    [
      4,
      [
        [0, 1, 2],
        [4, 4, 3],
        [4, 4, 5],
      ],
    ],
    [
      5,
      [
        [0, 1, 2],
        [3, 5, 5],
        [4, 5, 5],
      ],
    ],
  ];

  for (const [open, expected] of cases) {
    it(`fills three full rows with card ${open} open`, () => {
      const grid = draw(computeLayout(open), 3);
      expect(grid).toEqual(expected);
      expect(grid.flat()).not.toContain(-1);
    });
  }
});

describe("computeLayout on fewer columns", () => {
  it("opens a card across both columns of a tablet grid", () => {
    expect(draw(computeLayout(3, 2), 2)).toEqual([
      [0, 1],
      [3, 3],
      [3, 3],
      [2, 4],
      [5, -1],
    ]);
  });

  it("keeps a single phone column in order", () => {
    expect(draw(computeLayout(2, 1), 1)).toEqual([
      [0],
      [1],
      [2],
      [3],
      [4],
      [5],
    ]);
  });
});

describe("computeLayout rejects", () => {
  it("a card that doesn't exist", () => {
    expect(() => computeLayout(6)).toThrow(/card 6/);
    expect(() => computeLayout(-1)).toThrow(/card -1/);
  });
});
