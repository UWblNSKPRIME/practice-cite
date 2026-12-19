export function paginate(items, page, perPage) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(Math.max(1, Math.floor(page)), pages);
    const start = (safePage - 1) * perPage;
    return {
        data: items.slice(start, start + perPage),
        page: safePage,
        pages,
        total,
    };
}
//# sourceMappingURL=paginate.js.map