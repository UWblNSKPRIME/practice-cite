import { films } from './data.js';
import { requireElement } from './dom.js';
import { ADMIN_RULES } from './validators.js';
import { validateField, showFieldError, clearFieldError, renderErrorSummary, validateForm, } from './form-validation.js';
import { formDataToItem } from './form-data.js';
const formEl = requireElement('#item-form');
const summaryEl = requireElement('#error-summary');
const previewJsonEl = requireElement('#preview-json');
formEl.noValidate = true;
const context = {
    items: films,
    currentId: null,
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
formEl.addEventListener('focusout', (event) => {
    checkSingleField(event.target);
});
formEl.addEventListener('input', (event) => {
    const field = event.target;
    if (field.getAttribute('aria-invalid') === 'true') {
        checkSingleField(field);
    }
});
formEl.addEventListener('change', (event) => {
    checkSingleField(event.target);
});
formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(formEl, ADMIN_RULES, context);
    renderErrorSummary(errors, summaryEl);
    if (errors.length === 0) {
        const item = formDataToItem(new FormData(formEl));
        previewJsonEl.textContent = JSON.stringify(item, null, 2);
    }
});
formEl.addEventListener('reset', () => {
    summaryEl.hidden = true;
    previewJsonEl.textContent = '';
    Array.from(formEl.elements).forEach((el) => {
        if (el.name)
            clearFieldError(el);
    });
});
//# sourceMappingURL=admin-page.js.map