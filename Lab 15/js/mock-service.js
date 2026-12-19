import { films as seedFilms } from './data.js';
import { reviews } from './reviews-data.js';
import { applyFilters, filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isFilmItem, isReview, parseList, parseOne } from './parse.js';
import { paginate } from './paginate.js';
import { PER_PAGE } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
export function readMockOptions(search) {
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
    return { minDelayMs, maxDelayMs, failureRate, random: Math.random };
}
function pickDelay(options) {
    const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
    return Math.round(options.minDelayMs + options.random() * span);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
    let store = [...seedFilms];
    return {
        async getItems(signal) {
            return parseList(await respond(store, options, signal), isFilmItem);
        },
        async getPage(query, signal) {
            await delay(pickDelay(options), signal);
            const filtered = applyFilters(store, query);
            return paginate(filtered, query.page, PER_PAGE);
        },
        async getItem(id, signal) {
            const found = findById(store, id);
            const json = await respond(found ?? null, options, signal);
            const item = parseOne(json, isFilmItem);
            if (item === null)
                throw new NotFoundError(id);
            return item;
        },
        async getItemsByGenre(genre, signal) {
            return parseList(await respond(filterByCategory(store, genre), options, signal), isFilmItem);
        },
        async searchItems(query, signal) {
            return parseList(await respond(filterByQuery(store, query), options, signal), isFilmItem);
        },
        async getReviews(filmId, signal) {
            return parseList(await respond(reviews.filter((r) => r.filmId === filmId), options, signal), isReview);
        },
        async createItem(item, signal) {
            const created = { ...item, id: crypto.randomUUID() };
            await respond(created, options, signal);
            store = [...store, created];
            return created;
        },
        async updateItem(id, patch, signal) {
            const index = store.findIndex((f) => f.id === id);
            if (index === -1) {
                await delay(pickDelay(options), signal);
                throw new NotFoundError(id);
            }
            const existing = store[index];
            if (!existing)
                throw new NotFoundError(id);
            const updated = { ...existing, ...patch, id };
            await respond(updated, options, signal);
            store[index] = updated;
            return updated;
        },
        async deleteItem(id, signal) {
            const exists = store.some((f) => f.id === id);
            await delay(pickDelay(options), signal);
            if (!exists)
                throw new NotFoundError(id);
            store = store.filter((f) => f.id !== id);
        },
    };
}
//# sourceMappingURL=mock-service.js.map