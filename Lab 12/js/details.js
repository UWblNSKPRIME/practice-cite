import { formatDate, formatDuration } from './format.js';
export function renderNotFound(container) {
    document.title = 'Позицію не знайдено — Українське кіно';
    const h1 = document.createElement('h1');
    h1.textContent = 'Позицію не знайдено';
    const p = document.createElement('p');
    p.textContent = 'Перевірте адресу або поверніться до каталогу.';
    const link = document.createElement('a');
    link.href = 'index.html';
    link.textContent = 'Повернутися до каталогу';
    container.replaceChildren(h1, p, link);
}
export function renderDetails(item, container) {
    document.title = `${item.title} — Українське кіно`;
    const h1 = document.createElement('h1');
    h1.textContent = item.title;
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.imageAlt;
    img.width = 369;
    const desc = document.createElement('p');
    desc.textContent = item.description;
    const dl = document.createElement('dl');
    const fields = [
        ['Жанр', item.genre],
        ['Рік виходу', String(item.releaseYear)],
        ['Тривалість', formatDuration(item.durationMin)],
        ['Додано', formatDate(item.addedAt)],
        ['Статус', item.watched ? 'переглянуто' : 'не переглянуто'],
    ];
    for (const [label, value] of fields) {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        dl.append(dt, dd);
    }
    const table = document.createElement('table');
    const caption = document.createElement('caption');
    caption.textContent = 'Доступні версії фільму';
    table.append(caption);
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const col of ['Версія', 'Рік', 'Тривалість', 'Мова']) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = col;
        headRow.append(th);
    }
    thead.append(headRow);
    const tbody = document.createElement('tbody');
    for (const ver of item.versions) {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = ver.version;
        const tdYear = document.createElement('td');
        tdYear.textContent = String(ver.year);
        const tdDur = document.createElement('td');
        tdDur.textContent = formatDuration(ver.durationMin);
        const tdLang = document.createElement('td');
        tdLang.textContent = ver.language;
        tr.append(th, tdYear, tdDur, tdLang);
        tbody.append(tr);
    }
    table.append(thead, tbody);
    const back = document.createElement('p');
    const backLink = document.createElement('a');
    backLink.href = 'index.html';
    backLink.textContent = 'Повернутися до каталогу';
    back.append(backLink);
    container.replaceChildren(h1, img, desc, dl, table, back);
}
export function renderLookupResult(result, container) {
    switch (result.status) {
        case 'found':
            renderDetails(result.item, container);
            break;
        case 'not-found':
            renderNotFound(container);
            break;
    }
}
//# sourceMappingURL=details.js.map