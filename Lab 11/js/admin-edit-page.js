import { films } from './data.js';
import { requireElement } from './dom.js';
import { ADMIN_RULES } from './validators.js';
import { validateField, showFieldError, clearFieldError, renderErrorSummary, validateForm, } from './form-validation.js';
import { formDataToItem, fillForm } from './form-data.js';
const formEl = requireElement('#edit-form');
const summaryEl = requireElement('#error-summary');
const previewJsonEl = requireElement('#preview-json');
formEl.noValidate = true;
const id = new URLSearchParams(window.location.search).get('id') || 'film-1';
const currentItem = films.find((f) => f.id === id) ?? films[0];
if (currentItem) {
    fillForm(formEl, currentItem);
}
const context = {
    items: films,
    currentId: currentItem?.id ?? null,
    today: new Date().toISOString().slice(0, 10),
    currentYear: new Date().getFullYear(),
};
function checkSingleField(field) {
    if (!field.name || field.type === 'hidden')
        return;
    const msg = validateField(field, ADMIN_RULES, context);
    if (msg !== '') {
        showFieldError(field, msg);
    }
    else {
        clearFieldError(field);
    }
}
formEl.addEventListener('focusout', (event) => checkSingleField(event.target));
formEl.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true')
        checkSingleField(event.target);
});
formEl.addEventListener('change', (event) => checkSingleField(event.target));
formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(formEl, ADMIN_RULES, context);
    renderErrorSummary(errors, summaryEl);
    if (errors.length === 0) {
        const item = formDataToItem(new FormData(formEl));
        previewJsonEl.textContent = JSON.stringify(item, null, 2);
    }
});
formEl.addEventListener('reset', (event) => {
    event.preventDefault();
    if (currentItem)
        fillForm(formEl, currentItem);
    summaryEl.hidden = true;
    Array.from(formEl.elements).forEach((el) => {
        if (el.name)
            clearFieldError(el);
    });
});
//# sourceMappingURL=admin-edit-page.js.map