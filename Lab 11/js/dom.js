export function requireElement(selector, parent = document) {
    const el = parent.querySelector(selector);
    if (!el) {
        throw new Error(`Required element not found: ${selector}`);
    }
    return el;
}
//# sourceMappingURL=dom.js.map