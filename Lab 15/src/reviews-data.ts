import type { Review } from './types/review.js';

export const reviews: readonly Review[] = [
  {
    id: 'r1',
    filmId: 'film-1',
    author: 'Олена',
    rating: 5,
    comment: 'Безсмертна класика українського поетичного кіно.',
    createdAt: '2026-03-10',
  },
  {
    id: 'r2',
    filmId: 'film-1',
    author: 'Максим',
    rating: 5,
    comment: 'Неймовірна операторська робота та музика.',
    createdAt: '2026-03-14',
  },
  {
    id: 'r3',
    filmId: 'film-3',
    author: 'Ірина',
    rating: 5,
    comment: 'Дуже красива анімація, дивилися всією родиною.',
    createdAt: '2026-03-20',
  },
  {
    id: 'r4',
    filmId: 'film-3',
    author: 'Тарас',
    rating: 4,
    comment: 'Чудовий саундтрек та деталізація лісу.',
    createdAt: '2026-05-11',
  },
  {
    id: 'r5',
    filmId: 'film-2',
    author: 'Андрій',
    rating: 5,
    comment: 'Масштабний історичний бойовик із гарною картинкою.',
    createdAt: '2026-04-02',
  },
  {
    id: 'r6',
    filmId: 'film-2',
    author: 'Софія',
    rating: 4,
    comment: 'Вражаючі краєвиди Карпат і динамічний сюжет.',
    createdAt: '2026-04-15',
  },
];
