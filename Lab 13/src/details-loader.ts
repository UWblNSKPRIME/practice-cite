import type { FilmItem } from './types/film.js';
import type { Review } from './types/review.js';
import type { FilmService } from './film-service.js';

export interface DetailsData {
  item: FilmItem;
  reviews: readonly Review[] | null;
  related: readonly FilmItem[];
}

export async function loadDetails(
  service: FilmService,
  id: string,
  signal?: AbortSignal
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);

  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }

  const item = itemResult.value;
  const sameGenre = await service.getItemsByGenre(item.genre, signal);

  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related: sameGenre.filter((other) => other.id !== item.id).slice(0, 3),
  };
}
