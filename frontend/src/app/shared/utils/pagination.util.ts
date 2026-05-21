export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export type SortDirection = 'asc' | 'desc';

export function sortBy<T>(
  items: T[],
  key: keyof T,
  direction: SortDirection,
  compare?: (a: T, b: T) => number
): T[] {
  const sorted = [...items].sort((a, b) => {
    if (compare) {
      return compare(a, b);
    }
    const av = a[key];
    const bv = b[key];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') {
      return av - bv;
    }
    return String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' });
  });
  return direction === 'asc' ? sorted : sorted.reverse();
}
