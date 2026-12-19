import { PER_PAGE, type CatalogQuery, type Page } from './types/catalog-query.js';
import type { FilmItem, Genre, NewFilm } from './types/film.js';
import type { FilmPatch } from './types/film-patch.js';
import { buildCatalogParams, buildWhere } from './catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import type { FilmService } from './film-service.js';
import { isFilmItem, isRecord, isReview, parseList, parseOne } from './parse.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function createRequestInit(
  method: HttpMethod,
  body?: unknown,
  signal?: AbortSignal
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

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
  const where = buildWhere({ query, category: 'all', sort: 'title-asc', page: 1 });
  return where === null ? {} : { _where: JSON.stringify(where) };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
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

function parsePageResponse(json: string): Page<FilmItem> {
  const raw: unknown = JSON.parse(json);
  if (!isRecord(raw) || !Array.isArray(raw['data'])) {
    throw new ParseError();
  }
  const prev = typeof raw['prev'] === 'number' ? raw['prev'] : null;
  const first = typeof raw['first'] === 'number' ? raw['first'] : 1;
  const pages = typeof raw['pages'] === 'number' ? raw['pages'] : 1;
  const total = typeof raw['items'] === 'number' ? raw['items'] : raw['data'].length;
  const data = (raw['data'] as readonly unknown[]).filter(isFilmItem);
  return {
    data,
    page: prev !== null ? prev + 1 : first,
    pages,
    total,
  };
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
    const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getItems(signal) {
      return getList('items', {}, isFilmItem, signal);
    },

    async getPage(query: CatalogQuery, signal?: AbortSignal) {
      const url = buildUrl(baseUrl, 'items', buildCatalogParams(query, PER_PAGE));
      const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
      return parseOrThrow(() => parsePageResponse(text));
    },

    async getItem(id, signal) {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isFilmItem));
      if (item === null) throw new ParseError();
      return item;
    },

    getItemsByGenre(genre: Genre, signal) {
      return getList('items', { genre }, isFilmItem, signal);
    },

    searchItems(query, signal) {
      return getList('items', buildSearchParams(query), isFilmItem, signal);
    },

    getReviews(filmId, signal) {
      return getList('reviews', { filmId }, isReview, signal);
    },

    async createItem(item: NewFilm, signal?: AbortSignal) {
      const url = buildUrl(baseUrl, 'items');
      const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
      const created = parseOrThrow(() => parseOne(text, isFilmItem));
      if (created === null) throw new ParseError();
      return created;
    },

    async updateItem(id: string, patch: FilmPatch, signal?: AbortSignal) {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
        throw error;
      }
      const updated = parseOrThrow(() => parseOne(text, isFilmItem));
      if (updated === null) throw new ParseError();
      return updated;
    },

    async deleteItem(id: string, signal?: AbortSignal) {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      try {
        await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
        throw error;
      }
    },
  };
}
