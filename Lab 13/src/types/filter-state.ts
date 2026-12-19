import type { Genre } from './film.js';

export const SORT_KEYS = [
  'title-asc',
  'duration-asc',
  'duration-desc',
  'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: Genre | 'all';
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
};
