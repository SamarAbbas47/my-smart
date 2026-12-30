export function clampPage(page: number, totalPages: number): number {
  return Math.max(1, Math.min(page, totalPages));
}

export function getAdjacentPage(
  page: number,
  totalPages: number,
  direction: -1 | 1
): number {
  return clampPage(clampPage(page, totalPages) + direction, totalPages);
}
