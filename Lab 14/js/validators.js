import { normalize } from './collection.js';
export const validateTitleUnique = (value, context) => {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const duplicate = context.items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Фільм із такою назвою вже є в каталозі' : '';
};
export function validateTrimmedLength(min, max) {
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
export const validateNotInFuture = (value, context) => value !== '' && value > context.today
    ? 'Дата додавання не може бути в майбутньому'
    : '';
export const validateYearRange = (value, context) => {
    if (value === '')
        return '';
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
};
export const FEEDBACK_RULES = {
    name: [validateTrimmedLength(2, 80)],
    comment: [validateTrimmedLength(10, 500)],
};
//# sourceMappingURL=validators.js.map