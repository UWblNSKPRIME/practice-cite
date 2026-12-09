function cleanText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
export function formDataToItem(formData) {
    const idRaw = cleanText(formData.get('id'));
    const durationRaw = cleanText(formData.get('durationMin'));
    const yearRaw = cleanText(formData.get('releaseYear'));
    return {
        id: idRaw || crypto.randomUUID(),
        title: cleanText(formData.get('title')),
        code: cleanText(formData.get('code')),
        genre: cleanText(formData.get('genre')),
        durationMin: durationRaw === '' ? null : Number(durationRaw),
        releaseYear: yearRaw === '' ? null : Number(yearRaw),
        addedAt: cleanText(formData.get('addedAt')),
        description: cleanText(formData.get('description')),
        watched: formData.has('watched'),
        image: 'images/shadows-369.jpg',
        imageAlt: `Постер фільму «${cleanText(formData.get('title'))}»`,
    };
}
export function fillForm(form, item) {
    for (const [key, value] of Object.entries(item)) {
        const control = form.elements[key];
        if (!control)
            continue;
        if (control.type === 'checkbox') {
            control.checked = Boolean(value);
        }
        else if (value !== null && value !== undefined) {
            control.value = String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map