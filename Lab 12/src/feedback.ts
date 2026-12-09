import { requireElement } from './dom.js';
import { FEEDBACK_RULES } from './validators.js';
import type { ValidationContext, Validator } from './types/validation.js';
import { isFormField } from './form-fields.js';
import {
  validateField,
  showFieldError,
  clearFieldError,
  validateForm,
} from './form-validation.js';

const formEl = requireElement('#review-form', HTMLFormElement);
const statusEl = requireElement('#review-status', HTMLElement);

formEl.noValidate = true;

const ruleMap: ReadonlyMap<string, readonly Validator[]> = new Map(Object.entries(FEEDBACK_RULES));
const emptyContext: ValidationContext = {
  items: [],
  currentId: null,
  today: new Date().toISOString().slice(0, 10),
  currentYear: new Date().getFullYear(),
};

function checkTarget(target: EventTarget | null): void {
  if (!(target instanceof Element) || !isFormField(target)) return;
  if (!target.name) return;
  const msg = validateField(target, ruleMap, emptyContext);
  msg !== '' ? showFieldError(target, msg) : clearFieldError(target);
}

formEl.addEventListener('focusout', (event: FocusEvent) => checkTarget(event.target));
formEl.addEventListener('input', (event: Event) => {
  if (event.target instanceof Element && event.target.getAttribute('aria-invalid') === 'true') {
    checkTarget(event.target);
  }
});

formEl.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const errors = validateForm(formEl, ruleMap, emptyContext);
  if (errors.length === 0) {
    statusEl.textContent = 'Дякуємо! Ваш відгук успішно надіслано.';
    formEl.reset();
  }
});
