import { normalize } from './collection.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY, type CatalogQuery } from './types/catalog-query.js';
import type { SortKey } from './types/filter-state.js';

const SORT_PARAMS = {
  'title-asc': 'title',
  'duration-asc': 'durationMin',
  'duration-desc': '-durationMin',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

function parsePage(raw: string | null): number {
  if (raw === null) return DEFAULT_QUERY.page;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : DEFAULT_QUERY.page;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('q') ?? DEFAULT_QUERY.query,
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get('page')),
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.query !== DEFAULT_QUERY.query) params.set('q', query.query);
  if (query.category !== DEFAULT_QUERY.category) params.set('category', query.category);
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
  if (query.page !== DEFAULT_QUERY.page) params.set('page', String(query.page));
  const str = params.toString();
  return str === '' ? '' : `?${str}`;
}

export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== 'all') {
    where['genre'] = { eq: query.category };
  }
  const needle = normalize(query.query);
  if (needle !== '') {
    where['or'] = [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(
  query: CatalogQuery,
  perPage: number
): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
  };
  const where = buildWhere(query);
  if (where !== null) {
    params['_where'] = JSON.stringify(where);
  }
  return params;
}
