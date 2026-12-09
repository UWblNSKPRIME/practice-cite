import { getNativeMessage } from './messages.js';
export function validateField(field, rules, context) {
    if (typeof field.setCustomValidity === 'function') {
        field.setCustomValidity('');
    }
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(field, message) {
    const errorId = `${field.id}-error`;
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}
export function clearFieldError(field) {
    const errorId = `${field.id}-error`;
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
        errorEl.textContent = '';
    }
    field.removeAttribute('aria-invalid');
}
export function renderErrorSummary(errors, summaryEl) {
    if (errors.length === 0) {
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
        return;
    }
    const heading = document.createElement('h3');
    heading.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    for (const { field, message } of errors) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${field.id}`;
        a.textContent = message;
        li.append(a);
        list.append(li);
    }
    summaryEl.replaceChildren(heading, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function validateForm(form, rules, context) {
    const errors = [];
    const fields = Array.from(form.elements).filter((el) => el.name && el.type !== 'hidden' && el.type !== 'submit' && el.type !== 'reset');
    for (const field of fields) {
        const message = validateField(field, rules, context);
        if (message !== '') {
            showFieldError(field, message);
            errors.push({ field, message });
        }
        else {
            clearFieldError(field);
        }
    }
    return errors;
}
//# sourceMappingURL=form-validation.js.map