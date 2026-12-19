import { API_BASE_URL, type DataSource } from './config.js';
import type { FilmService } from './film-service.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';

export function createService(source: DataSource): FilmService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(DEFAULT_MOCK_OPTIONS);
  }
}
