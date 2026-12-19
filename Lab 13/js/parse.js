import { isGenre } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isFilmVersion(value) {
    return (isRecord(value) &&
        typeof value['version'] === 'string' &&
        typeof value['year'] === 'number' &&
        typeof value['durationMin'] === 'number' &&
        typeof value['language'] === 'string');
}
export function isFilmItem(value) {
    return (isRecord(value) &&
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
        value['versions'].every(isFilmVersion));
}
export function isReview(value) {
    return (isRecord(value) &&
        typeof value['id'] === 'string' &&
        typeof value['filmId'] === 'string' &&
        typeof value['author'] === 'string' &&
        typeof value['rating'] === 'number' &&
        typeof value['comment'] === 'string' &&
        typeof value['createdAt'] === 'string');
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data))
        return [];
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
//# sourceMappingURL=parse.js.map