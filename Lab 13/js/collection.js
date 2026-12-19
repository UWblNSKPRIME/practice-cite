const collator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') {
        return true;
    }
    return (normalize(item.title).includes(needle) ||
        normalize(item.description).includes(needle));
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.genre === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByDurationAsc(a, b) {
    return a.durationMin - b.durationMin;
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'duration-asc': compareByDurationAsc,
    'duration-desc': (a, b) => compareByDurationAsc(b, a),
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, watched: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.durationMin,
        min: Math.min(result.min, item.durationMin),
        max: Math.max(result.max, item.durationMin),
        watched: result.watched + (item.watched ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        total: acc.count === 0 ? null : acc.total,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        watched: acc.watched,
    };
}
function createEmptyCounts() {
    return {
        'Драма': 0,
        'Історичний': 0,
        'Анімація': 0,
        'Документальний': 0,
        'Трилер': 0,
        'Фантастика': 0,
        'Комедія': 0,
    };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.genre] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map