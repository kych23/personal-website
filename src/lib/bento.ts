/**
 * Where each hobby card sits in the About bento grid. Pure, so the layout
 * rule is unit-tested apart from the animation.
 *
 * The rule (PRD, About hobbies): the open card grows to 2×2 starting on its
 * own row, rightward from the left column and leftward from any other; the
 * other cards keep their order and fill the free cells row by row. On three
 * columns that always fills three full rows.
 */

/** A card's grid area, 1-based like CSS grid lines. */
export interface Slot {
  row: number;
  column: number;
  rowSpan: number;
  columnSpan: number;
}

export const CARD_COUNT = 6;

export function computeLayout(
  openIndex: number | null,
  columns = 3,
  count = CARD_COUNT,
): Slot[] {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new Error(
      `A bento grid needs a whole number of columns, not ${columns}`,
    );
  }
  if (
    openIndex !== null &&
    (!Number.isInteger(openIndex) || openIndex < 0 || openIndex >= count)
  ) {
    throw new Error(`There is no card ${openIndex} among ${count}`);
  }

  const taken = new Set<string>();
  const key = (row: number, column: number) => `${row},${column}`;
  const slots: Slot[] = Array(count);

  if (openIndex !== null) {
    const span = Math.min(2, columns);
    const row = Math.floor(openIndex / columns);
    const natural = openIndex % columns;
    // From the left column it grows right; from any other it grows left.
    const column = natural === 0 ? 0 : Math.min(natural - 1, columns - span);
    const rowSpan = columns > 1 ? 2 : 1;
    for (let r = row; r < row + rowSpan; r++) {
      for (let c = column; c < column + span; c++) taken.add(key(r, c));
    }
    slots[openIndex] = {
      row: row + 1,
      column: column + 1,
      rowSpan,
      columnSpan: span,
    };
  }

  // Everyone else takes the next free cell, reading row by row.
  let cell = 0;
  for (let card = 0; card < count; card++) {
    if (card === openIndex) continue;
    while (taken.has(key(Math.floor(cell / columns), cell % columns))) cell++;
    slots[card] = {
      row: Math.floor(cell / columns) + 1,
      column: (cell % columns) + 1,
      rowSpan: 1,
      columnSpan: 1,
    };
    cell++;
  }
  return slots;
}
