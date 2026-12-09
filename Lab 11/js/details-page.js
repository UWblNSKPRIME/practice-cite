import { films } from './data.js';
import { requireElement } from './dom.js';
import { renderDetails, renderNotFound } from './details.js';
const rootEl = requireElement('#details-root');
const id = new URLSearchParams(window.location.search).get('id');
const item = id ? films.find((film) => film.id === id) : null;
if (item) {
    renderDetails(item, rootEl);
}
else {
    renderNotFound(rootEl);
}
//# sourceMappingURL=details-page.js.map