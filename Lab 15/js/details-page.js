import { requireElement } from './dom.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadDetails } from './details-loader.js';
import { renderDetails, renderNotFound } from './details.js';
import { NotFoundError } from './errors.js';
import { formatDate } from './format.js';
import { describeError } from './load-state.js';
const rootEl = requireElement('#details-root', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)));
const id = new URLSearchParams(window.location.search).get('id');
async function openDetails() {
    if (id === null || id.trim() === '') {
        renderNotFound(rootEl);
        return;
    }
    rootEl.textContent = 'Завантаження…';
    try {
        const data = await loadDetails(service, id);
        renderDetails(data.item, rootEl);
        const reviewsSection = document.createElement('section');
        const reviewsHeading = document.createElement('h2');
        reviewsHeading.textContent = 'Відгуки';
        reviewsSection.append(reviewsHeading);
        if (data.reviews === null) {
            const p = document.createElement('p');
            p.textContent = 'Відгуки тимчасово недоступні';
            reviewsSection.append(p);
        }
        else if (data.reviews.length === 0) {
            const p = document.createElement('p');
            p.textContent = 'Відгуків поки немає';
            reviewsSection.append(p);
        }
        else {
            const ul = document.createElement('ul');
            for (const rev of data.reviews) {
                const li = document.createElement('li');
                li.textContent = `${rev.author} (${rev.rating}/5, ${formatDate(rev.createdAt)}): ${rev.comment}`;
                ul.append(li);
            }
            reviewsSection.append(ul);
        }
        rootEl.append(reviewsSection);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            renderNotFound(rootEl);
        }
        else {
            const info = describeError(error);
            rootEl.textContent = info.message;
            console.error(error);
        }
    }
}
void openDetails();
//# sourceMappingURL=details-page.js.map