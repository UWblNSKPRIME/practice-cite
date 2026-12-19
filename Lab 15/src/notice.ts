export const NOTICES = {
  created: 'Фільм успішно додано до каталогу.',
  updated: 'Зміни збережено.',
  deleted: 'Фільм видалено з каталогу.',
} as const;

export type Notice = keyof typeof NOTICES;

export function readNotice(params: URLSearchParams): string | null {
  const key = params.get('notice');
  if (key === 'created' || key === 'updated' || key === 'deleted') {
    return NOTICES[key];
  }
  return null;
}
