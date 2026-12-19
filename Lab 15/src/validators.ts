import { normalize } from './collection.js';
import type { NewFilm } from './types/film.js';
import type { Validator } from './types/validation.js';

export const validateTitleUnique: Validator = (value, context) => {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle
  );
  return duplicate ? 'Фільм із такою назвою вже є в каталозі' : '';
};

export function validateTrimmedLength(min: number, max: number): Validator {
  return (value) => {
    const len = value.trim().length;
    if (len > 0 && len < min) {
      return `Введіть щонайменше ${min} символів (без урахування пробілів на краях)`;
    }
    if (len > max) {
      return `Введіть не більше ${max} символів`;
    }
    return '';
  };
}

export const validateNotInFuture: Validator = (value, context) =>
  value !== '' && value > context.today
    ? 'Дата додавання не може бути в майбутньому'
    : '';

export const validateYearRange: Validator = (value, context) => {
  if (value === '') return '';
  const year = Number(value);
  const maxYear = context.currentYear + 1;
  if (year < 1888 || year > maxYear) {
    return `Рік виходу має бути від 1888 до ${maxYear}`;
  }
  return '';
};

export const ADMIN_RULES = {
  title: [validateTrimmedLength(2, 120), validateTitleUnique],
  releaseYear: [validateYearRange],
  addedAt: [validateNotInFuture],
  description: [validateTrimmedLength(0, 1000)],
} satisfies Partial<Record<keyof NewFilm, readonly Validator[]>>;

export const FEEDBACK_RULES = {
  name: [validateTrimmedLength(2, 80)],
  comment: [validateTrimmedLength(10, 500)],
};
