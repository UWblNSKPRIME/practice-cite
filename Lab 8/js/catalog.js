import { createCard } from './card.js';

export function createEmptyState() {
  const li = document.createElement('li');
  li.className = 'catalog__empty';
  li.textContent = 'Нічого не знайдено.';
  return li;
}

export function renderCatalog(items, container, template) {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState());
    return 0;
  }

  const elements = items.map((item) => createCard(item, template));
  container.replaceChildren(...elements);
  return elements.length;
}
