export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!isPressed));
    button.textContent = !isPressed ? 'У вибраному' : 'У вибране';
}
function toggleDescription(button) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const descId = button.getAttribute('aria-controls');
    const descEl = descId ? document.getElementById(descId) : null;
    button.setAttribute('aria-expanded', String(!isExpanded));
    button.textContent = !isExpanded ? 'Сховати опис' : 'Показати опис';
    if (descEl) {
        descEl.hidden = isExpanded;
    }
}
function runAction(action, button, onFavoriteChange) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button);
            if (onFavoriteChange)
                onFavoriteChange();
            break;
        case 'toggle-description':
            toggleDescription(button);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list, onFavoriteChange) {
    if (!(event.target instanceof Element))
        return;
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement))
        return;
    if (!list.contains(button))
        return;
    const action = button.dataset.action;
    if (!isCardAction(action))
        return;
    runAction(action, button, onFavoriteChange);
}
//# sourceMappingURL=actions.js.map