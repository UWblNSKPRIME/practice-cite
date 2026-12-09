import { buildDetailsUrl, formatDate, formatDuration } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const li = fragment.firstElementChild;
    const card = li.querySelector('.card');
    card.dataset.id = item.id;
    card.dataset.watched = String(item.watched);
    const titleLink = card.querySelector('.card__title a');
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    titleLink.href = buildDetailsUrl(item.id);
    const img = card.querySelector('.card__image');
    img.src = item.image;
    img.alt = item.imageAlt;
    card.querySelector('.card-genre').textContent = item.genre;
    const durationEl = card.querySelector('.card__duration');
    durationEl.value = String(item.durationMin);
    durationEl.textContent = formatDuration(item.durationMin);
    const dateEl = card.querySelector('.card__date');
    dateEl.dateTime = item.addedAt;
    dateEl.textContent = formatDate(item.addedAt);
    const statusEl = card.querySelector('.card__status');
    statusEl.textContent = item.watched ? 'переглянуто' : 'не переглянуто';
    const descId = `description-${item.id}`;
    const descEl = card.querySelector('.card__description');
    descEl.id = descId;
    descEl.textContent = item.description;
    descEl.hidden = true;
    const toggleBtn = card.querySelector('[data-action="toggle-description"]');
    toggleBtn.setAttribute('aria-controls', descId);
    toggleBtn.setAttribute('aria-expanded', 'false');
    return li;
}
//# sourceMappingURL=card.js.map