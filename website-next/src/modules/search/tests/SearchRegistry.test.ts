import { SearchRegistry } from '../core/SearchRegistry';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';

jest.mock('@payloadcms/plugin-seo', () => ({
  seoPlugin: () => (config: any) => config,
}));
jest.mock('@payloadcms/db-mongodb', () => ({
  mongooseAdapter: () => ({}),
}));
jest.mock('@payloadcms/richtext-lexical', () => ({
  lexicalEditor: () => ({}),
}));
jest.mock('@payloadcms/email-nodemailer', () => ({
  nodemailerAdapter: () => ({}),
}));

// Mock the actual config file to prevent it from loading
jest.mock('../../../../payload.config', () => ({
  default: {
    collections: [],
    plugins: [],
  },
}));

// Mock dependencies
jest.mock('@payload-config', () => ({}));
jest.mock('payload', () => ({
  getPayload: jest.fn()
}));

// Mock Provider
class MockProvider implements SearchProvider {
  name = 'Mock';
  collection = 'mock';
  async search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    return [];
  }
}

describe('SearchRegistry', () => {
  let registry: SearchRegistry;

  beforeEach(() => {
    // Reset registry for each test (if we were using a class we could instantiate new, 
    // but since we export a singleton, we might need a way to clear it or just test the class)
    // For testing purposes, we'll instantiate the class directly if exported, or rely on the singleton.
    // Since SearchRegistry class is not exported in the original file (only the instance), 
    // we might need to export the class for testing.
    // Assuming we updated SearchRegistry.ts to export the class:
    // export class SearchRegistry ...
    registry = new SearchRegistry(); 
  });

  it('should register a provider', () => {
    const provider = new MockProvider();
    registry.register(provider);
    expect(registry.getProviders()).toContain(provider);
  });

  it('should start with default providers', () => {
    // The constructor registers defaults
    const providers = registry.getProviders();
    expect(providers.length).toBeGreaterThan(0);
    expect(providers.some(p => p.name === 'Services')).toBe(true);
  });
});
