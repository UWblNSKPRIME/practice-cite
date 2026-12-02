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
  return forms[pluralRules.select(count)];
}

export function buildDetailsUrl(id) {
  const url = new URL('details.html', window.location.href);
  url.searchParams.set('id', id);
  return url.toString();
}
