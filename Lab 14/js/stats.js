const numberFormatter = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 1,
});
export function renderStats(stats, container) {
    const rows = [
        ['Знайдено фільмів', String(stats.count)],
        ['Середня тривалість', stats.average === null ? '—' : `${numberFormatter.format(stats.average)} хв`],
        ['Сумарний час', stats.total === null ? '—' : `${stats.total} хв`],
        ['Переглянуто', String(stats.watched)],
    ];
    const nodes = [];
    for (const [label, value] of rows) {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        nodes.push(dt, dd);
    }
    container.replaceChildren(...nodes);
}
//# sourceMappingURL=stats.js.map