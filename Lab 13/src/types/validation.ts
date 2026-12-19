import type { FilmItem } from './film.js';

export interface ValidationContext {
  items: readonly FilmItem[];
  currentId: string | null;
  today: string;
  currentYear: number;
}

export type Validator = (value: string, context: ValidationContext) => string;
