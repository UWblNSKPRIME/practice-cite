import type { FilmItem, NewFilm } from './types/film.js';
import type { FilmPatch } from './types/film-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewFilm)[] = [
  'title',
  'genre',
  'releaseYear',
  'durationMin',
  'addedAt',
  'description',
  'watched',
  'image',
  'imageAlt',
  'versions',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField<K extends keyof NewFilm>(
  patch: FilmPatch,
  source: NewFilm,
  key: K
): void {
  patch[key] = source[key];
}

export function diffItem(original: FilmItem, edited: NewFilm): FilmPatch {
  const patch: FilmPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: FilmPatch): boolean {
  return Object.keys(patch).length === 0;
}
