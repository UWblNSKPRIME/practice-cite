export interface Review {
  readonly id: string;
  readonly filmId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}
