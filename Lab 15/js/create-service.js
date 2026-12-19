import { API_BASE_URL } from './config.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
export function createService(source) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(DEFAULT_MOCK_OPTIONS);
    }
}
//# sourceMappingURL=create-service.js.map