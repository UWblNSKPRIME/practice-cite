export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getReviews(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameGenre = await service.getItemsByGenre(item.genre, signal);
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: sameGenre.filter((other) => other.id !== item.id).slice(0, 3),
    };
}
//# sourceMappingURL=details-loader.js.map