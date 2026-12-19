export const NOTICES = {
    created: 'Фільм успішно додано до каталогу.',
    updated: 'Зміни збережено.',
    deleted: 'Фільм видалено з каталогу.',
};
export function readNotice(params) {
    const key = params.get('notice');
    if (key === 'created' || key === 'updated' || key === 'deleted') {
        return NOTICES[key];
    }
    return null;
}
//# sourceMappingURL=notice.js.map