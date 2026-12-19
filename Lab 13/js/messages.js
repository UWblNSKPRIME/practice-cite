export function getNativeMessage(field) {
    const v = field.validity;
    if (v.valueMissing)
        return 'Заповніть це поле';
    if (v.badInput)
        return 'Введіть коректне число';
    if (!(field instanceof HTMLSelectElement)) {
        if (v.tooShort)
            return `Введіть щонайменше ${field.minLength} символів`;
        if (v.tooLong)
            return `Введіть не більше ${field.maxLength} символів`;
    }
    if (field instanceof HTMLInputElement) {
        if (v.rangeUnderflow)
            return `Значення має бути не менше ${field.min}`;
        if (v.rangeOverflow)
            return `Значення має бути не більше ${field.max}`;
        if (v.stepMismatch)
            return `Значення має відповідати кроку ${field.step || '1'}`;
        if (v.patternMismatch) {
            return field.dataset.patternMessage || 'Значення не відповідає очікуваному формату';
        }
        if (v.typeMismatch) {
            return field.type === 'email'
                ? 'Введіть адресу у форматі name@example.com'
                : 'Введіть значення у правильному форматі';
        }
    }
    return '';
}
//# sourceMappingURL=messages.js.map