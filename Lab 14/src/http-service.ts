import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import type { FilmService } from './film-service.js';
import { isFilmItem, isReview, parseList, parseOne } from './parse.js';

export type FetchFn = typeof fetch;

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {}
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') return {};
  const where = {
    or: [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error: unknown) {
    if (isAbortError(error)) throw error;
    throw new NetworkError({ cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(fn: () => T): T {
  try {
    return fn();
  } catch (error: unknown) {
    throw new ParseError({ cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch
): FilmService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, signal);
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getItems(signal) {
      return getList('items', {}, isFilmItem, signal);
    },

    async getItem(id, signal) {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isFilmItem));
      if (item === null) throw new ParseError();
      return item;
    },

    getItemsByGenre(genre, signal) {
      return getList('items', { genre }, isFilmItem, signal);
    },

    searchItems(query, signal) {
      return getList('items', buildSearchParams(query), isFilmItem, signal);
    },

    getReviews(filmId, signal) {
      return getList('reviews', { filmId }, isReview, signal);
    },
  };
}
