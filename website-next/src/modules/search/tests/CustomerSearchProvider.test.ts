import { CustomerSearchProvider } from '../providers/CustomerSearchProvider';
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

describe('CustomerSearchProvider', () => {
  let provider: CustomerSearchProvider;
  const mockFind = jest.fn();

  beforeEach(() => {
    provider = new CustomerSearchProvider();
    mockFind.mockReset();
    (getPayload as jest.Mock).mockResolvedValue({
      find: mockFind
    });
  });

  it('should return empty if context is public', async () => {
    const results = await provider.search('test', null, 'public');
    expect(results).toEqual([]);
    expect(mockFind).not.toHaveBeenCalled();
  });

  it('should call payload.find with correct parameters in admin context', async () => {
    const mockUser = { id: 'user1' } as User;
    mockFind.mockResolvedValue({ docs: [] });

    await provider.search('John', mockUser, 'admin');

    expect(mockFind).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'customers',
      overrideAccess: false, // CRITICAL
      user: mockUser,        // CRITICAL
      where: expect.objectContaining({
        or: expect.arrayContaining([
          { fullName: { like: 'John' } }
        ])
      })
    }));
  });
});
