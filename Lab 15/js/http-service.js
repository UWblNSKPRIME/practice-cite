import { PER_PAGE } from './types/catalog-query.js';
import { buildCatalogParams, buildWhere } from './catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isFilmItem, isRecord, isReview, parseList, parseOne } from './parse.js';
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const where = buildWhere({ query, category: 'all', sort: 'title-asc', page: 1 });
    return where === null ? {} : { _where: JSON.stringify(where) };
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
        if (isAbortError(error))
            throw error;
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
function parseOrThrow(fn) {
    try {
        return fn();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
function parsePageResponse(json) {
    const raw = JSON.parse(json);
    if (!isRecord(raw) || !Array.isArray(raw['data'])) {
        throw new ParseError();
    }
    const prev = typeof raw['prev'] === 'number' ? raw['prev'] : null;
    const first = typeof raw['first'] === 'number' ? raw['first'] : 1;
    const pages = typeof raw['pages'] === 'number' ? raw['pages'] : 1;
    const total = typeof raw['items'] === 'number' ? raw['items'] : raw['data'].length;
    const data = raw['data'].filter(isFilmItem);
    return {
        data,
        page: prev !== null ? prev + 1 : first,
        pages,
        total,
    };
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getItems(signal) {
            return getList('items', {}, isFilmItem, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'items', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            return parseOrThrow(() => parsePageResponse(text));
        },
        async getItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404)
                    throw new NotFoundError(id);
                throw error;
            }
            const item = parseOrThrow(() => parseOne(text, isFilmItem));
            if (item === null)
                throw new ParseError();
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
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'items');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isFilmItem));
            if (created === null)
                throw new ParseError();
            return created;
        },
        async updateItem(id, patch, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404)
                    throw new NotFoundError(id);
                throw error;
            }
            const updated = parseOrThrow(() => parseOne(text, isFilmItem));
            if (updated === null)
                throw new ParseError();
            return updated;
        },
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404)
                    throw new NotFoundError(id);
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map