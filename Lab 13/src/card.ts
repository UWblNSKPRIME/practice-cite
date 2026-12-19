import type { FilmItem } from './types/film.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl, formatDate, formatDuration } from './format.js';
import { createHighlightedText } from './highlight.js';

export function createCard(
  item: FilmItem,
  template: HTMLTemplateElement,
  query = ''
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const li = requireElement('li', HTMLLIElement, fragment);
  const card = requireElement('.card', HTMLElement, li);

  card.dataset.id = item.id;
  card.dataset.watched = String(item.watched);

  const titleLink = requireElement('.card__title a', HTMLAnchorElement, card);
  titleLink.replaceChildren(...createHighlightedText(item.title, query));
  titleLink.href = buildDetailsUrl(item.id);

  const img = requireElement('.card__image', HTMLImageElement, card);
  img.src = item.image;
  img.alt = item.imageAlt;

  requireElement('.card-genre', HTMLElement, card).textContent = item.genre;

  const durationEl = requireElement('.card__duration', HTMLDataElement, card);
  durationEl.value = String(item.durationMin);
  durationEl.textContent = formatDuration(item.durationMin);

  const dateEl = requireElement('.card__date', HTMLTimeElement, card);
  dateEl.dateTime = item.addedAt;
  dateEl.textContent = formatDate(item.addedAt);

  requireElement('.card__status', HTMLElement, card).textContent = item.watched
    ? 'переглянуто'
    : 'не переглянуто';

  const descId = `description-${item.id}`;
  const descEl = requireElement('.card__description', HTMLElement, card);
  descEl.id = descId;
  descEl.textContent = item.description;
  descEl.hidden = true;

  const toggleBtn = requireElement('[data-action="toggle-description"]', HTMLButtonElement, card);
  toggleBtn.setAttribute('aria-controls', descId);
  toggleBtn.setAttribute('aria-expanded', 'false');

  return li;
}
