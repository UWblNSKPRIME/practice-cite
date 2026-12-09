import { GENRES, type Genre } from './types/film.js';
import { SORT_KEYS, type SortKey } from './types/filter-state.js';

export function isGenre(value: string): value is Genre {
  return GENRES.some((g) => g === value);
}

export function isCategoryFilter(value: string): value is Genre | 'all' {
  return value === 'all' || isGenre(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((k) => k === value);
}
