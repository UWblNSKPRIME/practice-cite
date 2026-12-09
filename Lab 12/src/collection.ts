import type { FilmItem, Genre } from './types/film.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  total: number | null;
  average: number | null;
  min: number | null;
  max: number | null;
  watched: number;
}

export type LookupResult =
  | { status: 'found'; item: FilmItem }
  | { status: 'not-found'; id: string | null };

const collator = new Intl.Collator('uk-UA');

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: FilmItem, query: string): boolean {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }
  return (
    normalize(item.title).includes(needle) ||
    normalize(item.description).includes(needle)
  );
}

export function filterByQuery(items: readonly FilmItem[], query: string): FilmItem[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(
  items: readonly FilmItem[],
  category: Genre | 'all'
): FilmItem[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.genre === category);
}

export function compareByTitle(a: FilmItem, b: FilmItem): number {
  return collator.compare(a.title, b.title);
}

export function compareByDurationAsc(a: FilmItem, b: FilmItem): number {
  return a.durationMin - b.durationMin;
}

export function compareByDateDesc(a: FilmItem, b: FilmItem): number {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'duration-asc': compareByDurationAsc,
  'duration-desc': (a, b) => compareByDurationAsc(b, a),
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<FilmItem>>;

export function getComparator(sortKey: SortKey): Comparator<FilmItem> {
  return COMPARATORS[sortKey];
}

export function applyFilters(items: readonly FilmItem[], state: FilterState): FilmItem[] {
  return filterByCategory(filterByQuery(items, state.query), state.category)
    .toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly FilmItem[]): CatalogStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, watched: 0 };
  const acc = items.reduce(
    (result, item) => ({
      count: result.count + 1,
      total: result.total + item.durationMin,
      min: Math.min(result.min, item.durationMin),
      max: Math.max(result.max, item.durationMin),
      watched: result.watched + (item.watched ? 1 : 0),
    }),
    initial
  );

  return {
    count: acc.count,
    total: acc.count === 0 ? null : acc.total,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    watched: acc.watched,
  };
}

function createEmptyCounts(): Record<Genre, number> {
  return {
    'Драма': 0,
    'Історичний': 0,
    'Анімація': 0,
    'Документальний': 0,
    'Трилер': 0,
    'Фантастика': 0,
    'Комедія': 0,
  };
}

export function countByCategory(items: readonly FilmItem[]): Record<Genre, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.genre] += 1;
  }
  return counts;
}

export function findById<T extends { id: string }>(
  items: readonly T[],
  id: string
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(items: readonly FilmItem[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
