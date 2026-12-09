const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});
const pluralRules = new Intl.PluralRules('uk-UA');
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}
export function formatDuration(minutes) {
    return `${minutes} хв`;
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function buildDetailsUrl(id) {
    const url = new URL('details.html', window.location.href);
    url.searchParams.set('id', id);
    return url.toString();
}
export function genreLabel(genre) {
    switch (genre) {
        case 'Драма':
            return 'Драма';
        case 'Історичний':
            return 'Історичний';
        case 'Анімація':
            return 'Анімація';
        case 'Документальний':
            return 'Документальний';
        case 'Трилер':
            return 'Трилер';
        case 'Фантастика':
            return 'Фантастика';
        case 'Комедія':
            return 'Комедія';
        default: {
            const exhaustive = genre;
            return exhaustive;
        }
    }
}
//# sourceMappingURL=format.js.map