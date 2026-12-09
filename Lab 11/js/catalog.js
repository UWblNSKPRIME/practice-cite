import { createCard } from './card.js';
export function createEmptyState(state, totalCount) {
    const li = document.createElement('li');
    li.className = 'catalog__empty';
    const p = document.createElement('p');
    if (totalCount === 0) {
        p.textContent = 'У каталозі поки що немає жодного фільму.';
        li.append(p);
        return li;
    }
    const parts = [];
    if (state?.query?.trim()) {
        parts.push(`запит «${state.query.trim()}»`);
    }
    if (state?.category && state.category !== 'all') {
        parts.push(`категорія «${state.category}»`);
    }
    const details = parts.length > 0 ? ` (${parts.join(', ')})` : '';
    p.textContent = `Нічого не знайдено${details}.`;
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.dataset.action = 'reset-filters';
    resetBtn.textContent = 'Скинути фільтри';
    li.append(p, resetBtn);
    return li;
}
export function renderCatalog(items, container, template, state = {}, totalCount = items.length) {
    if (items.length === 0) {
        container.replaceChildren(createEmptyState(state, totalCount));
        return 0;
    }
    const elements = items.map((item) => createCard(item, template, state.query ?? ''));
    container.replaceChildren(...elements);
    return elements.length;
}
//# sourceMappingURL=catalog.js.map