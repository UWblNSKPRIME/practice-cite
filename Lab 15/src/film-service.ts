import type { FilmItem, Genre, NewFilm } from './types/film.js';
import type { Review } from './types/review.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { FilmPatch } from './types/film-patch.js';

export interface FilmService {
  getItems(signal?: AbortSignal): Promise<readonly FilmItem[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<FilmItem>>;
  getItem(id: string, signal?: AbortSignal): Promise<FilmItem>;
  getItemsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly FilmItem[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<readonly FilmItem[]>;
  getReviews(filmId: string, signal?: AbortSignal): Promise<readonly Review[]>;
  createItem(item: NewFilm, signal?: AbortSignal): Promise<FilmItem>;
  updateItem(id: string, patch: FilmPatch, signal?: AbortSignal): Promise<FilmItem>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
