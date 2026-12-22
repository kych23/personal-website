/** The items before and after `item` in `order`, for previous/next links. */
export function neighbors<T>(
  order: readonly T[],
  item: T,
  describe: (item: T) => string = String,
): { previous: T | undefined; next: T | undefined } {
  const index = order.indexOf(item);
  if (index === -1) throw new Error(`${describe(item)} is not in the list`);
  return { previous: order[index - 1], next: order[index + 1] };
}
