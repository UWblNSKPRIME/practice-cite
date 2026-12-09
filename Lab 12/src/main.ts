import { films } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { pluralize } from './format.js';
import { applyFilters, calculateStats } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';

const listEl = requireElement('#catalog-list', HTMLUListElement);
const templateEl = requireElement('#film-card-template', HTMLTemplateElement);
const favCounterEl = requireElement('#favorites-counter', HTMLElement);
const resultsCounterEl = requireElement('#results-counter', HTMLElement);
const filterFormEl = requireElement('#filter-form', HTMLFormElement);
const statsEl = requireElement('#stats-list', HTMLDListElement);

let state: FilterState = { ...DEFAULT_STATE };

function updateFavoritesCounter(): void {
  const count = listEl.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
  favCounterEl.textContent = `У вибраному ${count} ${word}`;
}

function updateView(): void {
  const filtered = applyFilters(films, state);
  const count = renderCatalog(filtered, listEl, templateEl, state, films.length);
  renderStats(calculateStats(filtered), statsEl);
  const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
  resultsCounterEl.textContent = `Знайдено ${count} ${word}`;
  updateFavoritesCounter();
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(filterFormEl));
  updateView();
}, 250);

filterFormEl.addEventListener('input', (event: Event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
    handleSearchInput();
  }
});

filterFormEl.addEventListener('change', (event: Event) => {
  if (!(event.target instanceof HTMLInputElement && event.target.name === 'query')) {
    state = readFilterState(new FormData(filterFormEl));
    updateView();
  }
});

filterFormEl.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  state = readFilterState(new FormData(filterFormEl));
  updateView();
});

filterFormEl.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  updateView();
});

listEl.addEventListener('click', (event: MouseEvent) => {
  if (event.target instanceof Element && event.target.closest('[data-action="reset-filters"]')) {
    filterFormEl.reset();
    return;
  }
  handleCatalogClick(event, listEl, updateFavoritesCounter);
});

updateView();
