import { films } from './data.js';
import { reviews } from './reviews-data.js';
import { filterByCategory, filterByQuery, findById } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isFilmItem, isReview, parseList, parseOne } from './parse.js';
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
    return {
        minDelayMs,
        maxDelayMs,
        failureRate,
        random: Math.random,
    };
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
    return {
        async getItems(signal) {
            return parseList(await respond(films, options, signal), isFilmItem);
        },
        async getItem(id, signal) {
            const found = findById(films, id);
            const json = await respond(found ?? null, options, signal);
            const item = parseOne(json, isFilmItem);
            if (item === null) {
                throw new NotFoundError(id);
            }
            return item;
        },
        async getItemsByGenre(genre, signal) {
            const filtered = filterByCategory(films, genre);
            return parseList(await respond(filtered, options, signal), isFilmItem);
        },
        async searchItems(query, signal) {
            const filtered = filterByQuery(films, query);
            return parseList(await respond(filtered, options, signal), isFilmItem);
        },
        async getReviews(filmId, signal) {
            const matched = reviews.filter((r) => r.filmId === filmId);
            return parseList(await respond(matched, options, signal), isReview);
        },
    };
}
//# sourceMappingURL=mock-service.js.map