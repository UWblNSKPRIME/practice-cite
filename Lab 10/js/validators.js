import { normalize } from './collection.js';

export function validateTitleUnique(value, context) {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = (context.items ?? []).some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle
  );
  return duplicate ? 'Фільм із такою назвою вже є в каталозі' : '';
}

export function validateTrimmedLength(min, max) {
  return (value) => {
    const len = String(value ?? '').trim().length;
    if (len > 0 && len < min) {
      return `Введіть щонайменше ${min} символів (без урахування пробілів на краях)`;
    }
    if (len > max) {
      return `Введіть не більше ${max} символів`;
    }
    return '';
  };
}

export function validateNotInFuture(value, context) {
  return value !== '' && context.today && value > context.today
    ? 'Дата додавання не може бути в майбутньому'
    : '';
}

export function validateYearRange(value, context) {
  if (value === '') return '';
  const year = Number(value);
  const maxYear = (context.currentYear ?? 2026) + 1;
  if (year < 1888 || year > maxYear) {
    return `Рік виходу має бути від 1888 до ${maxYear}`;
  }
  return '';
}

export const ADMIN_RULES = {
  title: [validateTrimmedLength(2, 120), validateTitleUnique],
  releaseYear: [validateYearRange],
  addedAt: [validateNotInFuture],
  description: [validateTrimmedLength(0, 1000)],
};

export const FEEDBACK_RULES = {
  name: [validateTrimmedLength(2, 80)],
  comment: [validateTrimmedLength(10, 500)],
};
