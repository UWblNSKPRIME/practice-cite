import type { FilmItem, NewFilm } from './types/film.js';
import { isGenre } from './guards.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { isFormField } from './form-fields.js';

export type ParseResult =
  | { ok: true; item: NewFilm }
  | { ok: false; field: keyof NewFilm };

function cleanText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function formDataToItem(data: FormData): ParseResult {
  const title = cleanText(readText(data, 'title'));
  if (title === '') return { ok: false, field: 'title' };

  const genreRaw = cleanText(readText(data, 'genre'));
  if (!isGenre(genreRaw)) return { ok: false, field: 'genre' };

  const durationMin = parseOptionalNumber(readText(data, 'durationMin'));
  if (durationMin === null) return { ok: false, field: 'durationMin' };

  const releaseYear = parseOptionalNumber(readText(data, 'releaseYear'));
  if (releaseYear === null) return { ok: false, field: 'releaseYear' };

  return {
    ok: true,
    item: {
      title,
      genre: genreRaw,
      durationMin,
      releaseYear,
      addedAt: cleanText(readText(data, 'addedAt')),
      description: cleanText(readText(data, 'description')),
      watched: data.has('watched'),
      image: 'images/shadows-369.jpg',
      imageAlt: `Постер фільму «${title}»`,
      versions: [],
    },
  };
}

export function fillForm(form: HTMLFormElement, item: FilmItem): void {
  const entries: [string, unknown][] = Object.entries(item);
  for (const [key, value] of entries) {
    const control = form.elements.namedItem(key);
    if (control instanceof RadioNodeList) {
      control.value = String(value ?? '');
    } else if (control instanceof Element && isFormField(control)) {
      if (control instanceof HTMLInputElement && control.type === 'checkbox') {
        control.checked = Boolean(value);
      } else if (value !== null && value !== undefined) {
        control.value = String(value);
      }
    }
  }
}
