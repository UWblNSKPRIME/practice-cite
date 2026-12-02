import { films } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { pluralize } from './format.js';

const listEl = requireElement('#catalog-list');
const templateEl = requireElement('#film-card-template');
const favCounterEl = requireElement('#favorites-counter');

function updateFavoritesCounter() {
  const count = listEl.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  const word = pluralize(count, {
    one: 'фільм',
    few: 'фільми',
    many: 'фільмів',
    other: 'фільми',
  });
  favCounterEl.textContent = `У вибраному ${count} ${word}`;
}

renderCatalog(films, listEl, templateEl);
updateFavoritesCounter();

listEl.addEventListener('click', (event) => {
  handleCatalogClick(event, updateFavoritesCounter);
});
