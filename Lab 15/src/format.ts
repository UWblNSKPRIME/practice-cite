import type { Genre } from './types/film.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function formatDuration(minutes: number): string {
  return `${minutes} хв`;
}

export function pluralize(count: number, forms: PluralForms): string {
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

export function buildDetailsUrl(id: string): string {
  const url = new URL('details.html', window.location.href);
  url.searchParams.set('id', id);
  return url.toString();
}

export function genreLabel(genre: Genre): string {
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
      const exhaustive: never = genre;
      return exhaustive;
    }
  }
}
