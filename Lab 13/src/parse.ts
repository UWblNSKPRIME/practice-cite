import type { FilmItem, FilmVersion } from './types/film.js';
import type { Review } from './types/review.js';
import { isGenre } from './guards.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFilmVersion(value: unknown): value is FilmVersion {
  return (
    isRecord(value) &&
    typeof value['version'] === 'string' &&
    typeof value['year'] === 'number' &&
    typeof value['durationMin'] === 'number' &&
    typeof value['language'] === 'string'
  );
}

export function isFilmItem(value: unknown): value is FilmItem {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof value['genre'] === 'string' &&
    isGenre(value['genre']) &&
    typeof value['releaseYear'] === 'number' &&
    typeof value['durationMin'] === 'number' &&
    typeof value['addedAt'] === 'string' &&
    typeof value['description'] === 'string' &&
    typeof value['watched'] === 'boolean' &&
    typeof value['image'] === 'string' &&
    typeof value['imageAlt'] === 'string' &&
    Array.isArray(value['versions']) &&
    value['versions'].every(isFilmVersion)
  );
}

export function isReview(value: unknown): value is Review {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['filmId'] === 'string' &&
    typeof value['author'] === 'string' &&
    typeof value['rating'] === 'number' &&
    typeof value['comment'] === 'string' &&
    typeof value['createdAt'] === 'string'
  );
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) return [];
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T
): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}
