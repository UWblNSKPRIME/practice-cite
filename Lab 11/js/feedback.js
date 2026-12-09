import { requireElement } from './dom.js';
import { FEEDBACK_RULES } from './validators.js';
import { validateField, showFieldError, clearFieldError, validateForm, } from './form-validation.js';
const formEl = requireElement('#review-form');
const statusEl = requireElement('#review-status');
formEl.noValidate = true;
formEl.addEventListener('focusout', (event) => {
    const field = event.target;
    if (!field.name)
        return;
    const msg = validateField(field, FEEDBACK_RULES, {});
    msg !== '' ? showFieldError(field, msg) : clearFieldError(field);
});
formEl.addEventListener('input', (event) => {
    const field = event.target;
    if (field.getAttribute('aria-invalid') === 'true') {
        const msg = validateField(field, FEEDBACK_RULES, {});
        msg !== '' ? showFieldError(field, msg) : clearFieldError(field);
    }
});
formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(formEl, FEEDBACK_RULES, {});
    if (errors.length === 0) {
        statusEl.textContent = 'Дякуємо! Ваш відгук успішно надіслано.';
        formEl.reset();
    }
});
//# sourceMappingURL=feedback.js.map