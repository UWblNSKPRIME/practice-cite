import { films } from './data.js';
import { reviews } from './reviews-data.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { FilmService } from './film-service.js';
import { isFilmItem, isReview, parseList, parseOne } from './parse.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const delayRaw = params.get('delay');
  const failRaw = params.get('failureRate');

  let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
  let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;
  if (delayRaw !== null && delayRaw.trim() !== '') {
    const parsedDelay = Number(delayRaw);
    if (Number.isFinite(parsedDelay) && parsedDelay >= 0) {
      minDelayMs = parsedDelay;
      maxDelayMs = parsedDelay;
    }
  }

  let failureRate = DEFAULT_MOCK_OPTIONS.failureRate;
  if (failRaw !== null && failRaw.trim() !== '') {
    const parsedFail = Number(failRaw);
    if (Number.isFinite(parsedFail) && parsedFail >= 0 && parsedFail <= 1) {
      failureRate = parsedFail;
    }
  }

  return {
    minDelayMs,
    maxDelayMs,
    failureRate,
    random: Math.random,
  };
}

function pickDelay(options: MockOptions): number {
  const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
  return Math.round(options.minDelayMs + options.random() * span);
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(options: MockOptions = DEFAULT_MOCK_OPTIONS): FilmService {
  return {
    async getItems(signal?: AbortSignal) {
      return parseList(await respond(films, options, signal), isFilmItem);
    },

    async getItem(id: string, signal?: AbortSignal) {
      const found = findById(films, id);
      const json = await respond(found ?? null, options, signal);
      const item = parseOne(json, isFilmItem);
      if (item === null) {
        throw new NotFoundError(id);
      }
      return item;
    },

    async getItemsByGenre(genre, signal?: AbortSignal) {
      const filtered = filterByCategory(films, genre);
      return parseList(await respond(filtered, options, signal), isFilmItem);
    },

    async searchItems(query: string, signal?: AbortSignal) {
      const filtered = filterByQuery(films, query);
      return parseList(await respond(filtered, options, signal), isFilmItem);
    },

    async getReviews(filmId: string, signal?: AbortSignal) {
      const matched = reviews.filter((r) => r.filmId === filmId);
      return parseList(await respond(matched, options, signal), isReview);
    },
  };
}
