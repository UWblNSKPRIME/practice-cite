import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { pluralize } from './format.js';
import { calculateStats, filterByCategory, getComparator } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { isAbortError } from './errors.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';

const listEl = requireElement('#catalog-list', HTMLUListElement);
const templateEl = requireElement('#film-card-template', HTMLTemplateElement);
const favCounterEl = requireElement('#favorites-counter', HTMLElement);
const resultsCounterEl = requireElement('#results-counter', HTMLElement);
const filterFormEl = requireElement('#filter-form', HTMLFormElement);
const statsEl = requireElement('#stats-list', HTMLDListElement);

const service = createService(readDataSource(new URL(window.location.href)));
const nextSignal = createLatestRequest();
let state: FilterState = { ...DEFAULT_STATE };

function updateFavoritesCounter(): void {
  const count = listEl.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
  favCounterEl.textContent = `У вибраному ${count} ${word}`;
}

async function loadCatalog(currentState: FilterState, signal: AbortSignal): Promise<void> {
  listEl.setAttribute('aria-busy', 'true');
  resultsCounterEl.textContent = 'Завантаження…';

  try {
    const items = await retry(
      () => service.searchItems(currentState.query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500, signal }
    );
    const filtered = filterByCategory(items, currentState.category).toSorted(
      getComparator(currentState.sort)
    );
    const count = renderCatalog(filtered, listEl, templateEl, currentState, items.length);
    renderStats(calculateStats(filtered), statsEl);
    const word = pluralize(count, { one: 'фільм', few: 'фільми', many: 'фільмів', other: 'фільми' });
    resultsCounterEl.textContent = `Знайдено ${count} ${word}`;
    updateFavoritesCounter();
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    const info = describeError(error);
    resultsCounterEl.textContent = info.message;
    listEl.replaceChildren();
    console.error(error);
  } finally {
    listEl.removeAttribute('aria-busy');
  }
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(filterFormEl));
  void loadCatalog(state, nextSignal());
}, 250);

filterFormEl.addEventListener('input', (event: Event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
    handleSearchInput();
  }
});

filterFormEl.addEventListener('change', (event: Event) => {
  if (!(event.target instanceof HTMLInputElement && event.target.name === 'query')) {
    state = readFilterState(new FormData(filterFormEl));
    void loadCatalog(state, nextSignal());
  }
});

filterFormEl.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  state = readFilterState(new FormData(filterFormEl));
  void loadCatalog(state, nextSignal());
});

filterFormEl.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  void loadCatalog(state, nextSignal());
});

listEl.addEventListener('click', (event: MouseEvent) => {
  if (event.target instanceof Element && event.target.closest('[data-action="reset-filters"]')) {
    filterFormEl.reset();
    return;
  }
  handleCatalogClick(event, listEl, updateFavoritesCounter);
});

void loadCatalog(state, nextSignal());
