import { films } from './data.js';
import { requireElement } from './dom.js';
import { ADMIN_RULES } from './validators.js';
import type { ValidationContext, Validator } from './types/validation.js';
import { isFormField, getFields } from './form-fields.js';
import {
  validateField,
  showFieldError,
  clearFieldError,
  renderErrorSummary,
  validateForm,
} from './form-validation.js';
import { formDataToItem } from './form-data.js';

const formEl = requireElement('#item-form', HTMLFormElement);
const summaryEl = requireElement('#error-summary', HTMLElement);
const previewJsonEl = requireElement('#preview-json', HTMLElement);

formEl.noValidate = true;

const ruleMap: ReadonlyMap<string, readonly Validator[]> = new Map(Object.entries(ADMIN_RULES));

const context: ValidationContext = {
  items: films,
  currentId: null,
  today: new Date().toISOString().slice(0, 10),
  currentYear: new Date().getFullYear(),
};

function checkTarget(target: EventTarget | null): void {
  if (!(target instanceof Element) || !isFormField(target)) return;
  if (!target.name || target.type === 'hidden') return;
  const msg = validateField(target, ruleMap, context);
  msg !== '' ? showFieldError(target, msg) : clearFieldError(target);
}

formEl.addEventListener('focusout', (event: FocusEvent) => checkTarget(event.target));
formEl.addEventListener('input', (event: Event) => {
  if (event.target instanceof Element && event.target.getAttribute('aria-invalid') === 'true') {
    checkTarget(event.target);
  }
});
formEl.addEventListener('change', (event: Event) => checkTarget(event.target));

formEl.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const errors = validateForm(formEl, ruleMap, context);
  renderErrorSummary(errors, summaryEl);
  if (errors.length === 0) {
    const parsed = formDataToItem(new FormData(formEl));
    if (parsed.ok) {
      previewJsonEl.textContent = JSON.stringify(parsed.item, null, 2);
    } else {
      previewJsonEl.textContent = `Помилка розбору поля: ${parsed.field}`;
    }
  }
});

formEl.addEventListener('reset', () => {
  summaryEl.hidden = true;
  previewJsonEl.textContent = '';
  getFields(formEl).forEach(clearFieldError);
});
