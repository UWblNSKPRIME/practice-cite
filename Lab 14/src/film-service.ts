import type { FilmItem, Genre } from './types/film.js';
import type { Review } from './types/review.js';

export interface FilmService {
  getItems(signal?: AbortSignal): Promise<readonly FilmItem[]>;
  getItem(id: string, signal?: AbortSignal): Promise<FilmItem>;
  getItemsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly FilmItem[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<readonly FilmItem[]>;
  getReviews(filmId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
