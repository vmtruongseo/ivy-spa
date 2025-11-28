import { ServiceSearchProvider } from '../providers/ServiceSearchProvider';
import { User } from '@/payload-types';
import { getPayload } from 'payload';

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

// Mock Payload & Config
jest.mock('@payload-config', () => ({}));
jest.mock('payload', () => ({
  getPayload: jest.fn()
}));

describe('ServiceSearchProvider', () => {
  let provider: ServiceSearchProvider;
  let mockPayload: any;
  let mockUser: User;

  beforeEach(() => {
    provider = new ServiceSearchProvider();
    mockUser = {
      id: 'user-1',
      email: 'user@example.com',
      roles: ['customer'],
    } as unknown as User;

    mockPayload = {
      find: jest.fn(),
    };
    (getPayload as jest.Mock).mockResolvedValue(mockPayload);
  });

  it('should have correct metadata', () => {
    expect(provider.name).toBe('Services');
    expect(provider.collection).toBe('services');
    expect(provider.requiredPermission).toBeUndefined();
  });

  it('should search with correct query structure', async () => {
    mockPayload.find.mockResolvedValue({
      docs: [
        {
          id: 'service-1',
          name: { vi: 'Chăm sóc da mặt', en: 'Facial Care' },
          slug: 'facial-care',
          category: { name: { vi: 'Da mặt', en: 'Face' } }
        }
      ]
    });

    const results = await provider.search('facial', null, 'public');

    expect(mockPayload.find).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'services',
      where: {
        or: [
          { 'name.vi': { like: 'facial' } },
          { 'name.en': { like: 'facial' } },
        ]
      },
      overrideAccess: false,
      locale: 'all'
    }));

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Chăm sóc da mặt');
    expect(results[0].subtitle).toBe('Da mặt');
    expect(results[0].url).toBe('/services/facial-care');
  });

  it('should handle missing localized data gracefully', async () => {
    mockPayload.find.mockResolvedValue({
      docs: [
        {
          id: 'service-2',
          name: { en: 'Only English' }, // Missing VI
          slug: 'only-english',
          // Missing category
        }
      ]
    });

    const results = await provider.search('english', null, 'public');

    expect(results[0].title).toBe('Only English');
    expect(results[0].subtitle).toBe('Service'); // Fallback
  });
});
