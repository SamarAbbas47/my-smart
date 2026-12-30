export type PaginationItem = number | "ellipsis";

export function clampPage(page: number, totalPages: number): number {
  const lastPage = Number.isFinite(totalPages)
    ? Math.max(1, Math.trunc(totalPages))
    : 1;
  const requestedPage = Number.isFinite(page) ? Math.trunc(page) : 1;

  return Math.max(1, Math.min(requestedPage, lastPage));
}

export function getAdjacentPage(
  page: number,
  totalPages: number,
  direction: -1 | 1
): number {
  return clampPage(clampPage(page, totalPages) + direction, totalPages);
}

export function getPaginationItems(
  currentPage: number,
  totalPages: number
): PaginationItem[] {
  const lastPage = clampPage(totalPages, totalPages);
  const page = clampPage(currentPage, lastPage);

  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const items: PaginationItem[] = [1];
  if (page > 3) items.push("ellipsis");

  const start = Math.max(2, page - 1);
  const end = Math.min(lastPage - 1, page + 1);
  for (let number = start; number <= end; number += 1) {
    items.push(number);
  }

  if (page < lastPage - 2) items.push("ellipsis");
  items.push(lastPage);
  return items;
}
