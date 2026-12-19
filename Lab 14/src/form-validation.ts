import type { ValidationContext, Validator } from './types/validation.js';
import { getFields, type FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';

export interface FieldError {
  field: FormField;
  message: string;
}

export function getRules(
  rules: ReadonlyMap<string, readonly Validator[]>,
  name: string
): readonly Validator[] {
  return rules.get(name) ?? [];
}

export function validateField(
  field: FormField,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext
): string {
  field.setCustomValidity('');
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }
  const fieldRules = getRules(rules, field.name);
  for (const rule of fieldRules) {
    const message = rule(field.value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }
  return '';
}

export function showFieldError(field: FormField, message: string): void {
  const errorEl = document.getElementById(`${field.id}-error`);
  if (errorEl) {
    errorEl.textContent = message;
  }
  field.setAttribute('aria-invalid', 'true');
}

export function clearFieldError(field: FormField): void {
  const errorEl = document.getElementById(`${field.id}-error`);
  if (errorEl) {
    errorEl.textContent = '';
  }
  field.removeAttribute('aria-invalid');
}

export function renderErrorSummary(errors: readonly FieldError[], summaryEl: HTMLElement): void {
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

export function validateForm(
  form: HTMLFormElement,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext
): FieldError[] {
  const errors: FieldError[] = [];
  const fields = getFields(form).filter((el) => el.name && el.type !== 'hidden');

  for (const field of fields) {
    const message = validateField(field, rules, context);
    if (message !== '') {
      showFieldError(field, message);
      errors.push({ field, message });
    } else {
      clearFieldError(field);
    }
  }
  return errors;
}
