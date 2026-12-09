import { films } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { pluralize } from './format.js';
import { applyFilters, calculateStats } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
const listEl = requireElement('#catalog-list');
const templateEl = requireElement('#film-card-template');
const favCounterEl = requireElement('#favorites-counter');
const resultsCounterEl = requireElement('#results-counter');
const filterFormEl = requireElement('#filter-form');
const statsEl = requireElement('#stats-list');
let state = { ...DEFAULT_STATE };
function updateFavoritesCounter() {
    const count = listEl.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
    favCounterEl.textContent = `У вибраному ${count} ${word}`;
}
function updateView() {
    const filtered = applyFilters(films, state);
    const count = renderCatalog(filtered, listEl, templateEl, state, films.length);
    renderStats(calculateStats(filtered), statsEl);
    const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
    resultsCounterEl.textContent = `Знайдено ${count} ${word}`;
    updateFavoritesCounter();
}
const handleSearchInput = debounce(() => {
    state = readFilterState(filterFormEl);
    updateView();
}, 250);
filterFormEl.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        handleSearchInput();
    }
});
filterFormEl.addEventListener('change', (event) => {
    if (event.target.name !== 'query') {
        state = readFilterState(filterFormEl);
        updateView();
    }
});
filterFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(filterFormEl);
    updateView();
});
filterFormEl.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updateView();
});
listEl.addEventListener('click', (event) => {
    const resetBtn = event.target.closest('[data-action="reset-filters"]');
    if (resetBtn) {
        filterFormEl.reset();
        return;
    }
    handleCatalogClick(event, updateFavoritesCounter);
});
updateView();
//# sourceMappingURL=main.js.map