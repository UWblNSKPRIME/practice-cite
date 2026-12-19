import { GENRES } from './types/film.js';
import { SORT_KEYS } from './types/filter-state.js';
export function isGenre(value) {
    return GENRES.some((g) => g === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isGenre(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((k) => k === value);
}
//# sourceMappingURL=guards.js.map