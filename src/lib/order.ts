/** Entries sorted by their `order` field; two sharing one fails the build. */
export function inOrder<T extends { data: { order: number } }>(
  entries: T[],
  what: string,
): T[] {
  const orders = entries.map(({ data }) => data.order);
  if (new Set(orders).size !== orders.length) {
    throw new Error(`Two ${what} share an order: ${orders.join(", ")}`);
  }
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}
