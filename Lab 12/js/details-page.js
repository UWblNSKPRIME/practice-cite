import { films } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { renderLookupResult } from './details.js';
const rootEl = requireElement('#details-root', HTMLElement);
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(films, id);
renderLookupResult(result, rootEl);
//# sourceMappingURL=details-page.js.map