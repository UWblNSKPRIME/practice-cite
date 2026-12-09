export function handleCatalogClick(event, onFavoriteChange) {
    const button = event.target.closest('[data-action]');
    if (button === null || !event.currentTarget.contains(button)) {
        return;
    }
    const card = button.closest('.card');
    if (!card) {
        return;
    }
    if (button.dataset.action === 'favorite') {
        const isPressed = button.getAttribute('aria-pressed') === 'true';
        button.setAttribute('aria-pressed', String(!isPressed));
        button.textContent = !isPressed ? 'У вибраному' : 'У вибране';
        if (onFavoriteChange) {
            onFavoriteChange();
        }
    }
    else if (button.dataset.action === 'toggle-description') {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        const descId = button.getAttribute('aria-controls');
        const descEl = descId ? document.getElementById(descId) : null;
        button.setAttribute('aria-expanded', String(!isExpanded));
        button.textContent = !isExpanded ? 'Сховати опис' : 'Показати опис';
        if (descEl) {
            descEl.hidden = isExpanded;
        }
    }
}
//# sourceMappingURL=actions.js.map