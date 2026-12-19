export const GENRES = [
  'Драма',
  'Історичний',
  'Анімація',
  'Документальний',
  'Трилер',
  'Фантастика',
  'Комедія',
] as const;

export type Genre = (typeof GENRES)[number];

export interface FilmVersion {
  version: string;
  year: number;
  durationMin: number;
  language: string;
}

export interface FilmItem {
  readonly id: string;
  title: string;
  genre: Genre;
  releaseYear: number;
  durationMin: number;
  addedAt: string;
  description: string;
  watched: boolean;
  image: string;
  imageAlt: string;
  versions: readonly FilmVersion[];
}

export type NewFilm = Omit<FilmItem, 'id'>;
