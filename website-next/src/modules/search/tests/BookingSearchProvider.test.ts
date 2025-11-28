import { BookingSearchProvider } from '../providers/BookingSearchProvider';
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

describe('BookingSearchProvider', () => {
  let provider: BookingSearchProvider;
  let mockPayload: any;
  let mockUser: User;

  beforeEach(() => {
    provider = new BookingSearchProvider();
    mockUser = {
      id: 'user-1',
      email: 'staff@ivyspa.com',
      roles: ['staff'],
    } as unknown as User;

    mockPayload = {
      find: jest.fn(),
    };
    (getPayload as jest.Mock).mockResolvedValue(mockPayload);
  });

  it('should have correct metadata', () => {
    expect(provider.name).toBe('Bookings');
    expect(provider.collection).toBe('bookings');
    expect(provider.requiredPermission).toBe('service-ops:bookings:read');
  });

  it('should return empty array for public context', async () => {
    const results = await provider.search('pending', mockUser, 'public');
    expect(results).toEqual([]);
    expect(mockPayload.find).not.toHaveBeenCalled();
  });

  it('should search by Status', async () => {
    mockPayload.find.mockResolvedValue({
      docs: [
        {
          id: 'booking-1',
          status: 'pending',
          startTime: '2025-11-28T10:00:00.000Z',
          customer: { fullName: 'John Doe' }
        }
      ]
    });

    const results = await provider.search('pending', mockUser, 'admin');

    expect(mockPayload.find).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'bookings',
      where: { or: [{ status: { equals: 'pending' } }] },
      overrideAccess: false,
      user: mockUser
    }));

    expect(results).toHaveLength(1);
    expect(results[0].title).toContain('PENDING');
    expect(results[0].type).toBe('booking');
  });

  it('should search by ID', async () => {
    const validId = '507f1f77bcf86cd799439011'; // 24 hex chars
    mockPayload.find.mockResolvedValue({
      docs: [
        {
          id: validId,
          status: 'confirmed',
          startTime: '2025-11-28T10:00:00.000Z',
          customer: { fullName: 'Jane Doe' }
        }
      ]
    });

    const results = await provider.search(validId, mockUser, 'admin');

    expect(mockPayload.find).toHaveBeenCalledWith(expect.objectContaining({
      where: { or: [{ id: { equals: validId } }] }
    }));
  });

  it('should return empty if query does not match ID or Status', async () => {
    const results = await provider.search('InvalidQuery', mockUser, 'admin');
    
    expect(mockPayload.find).not.toHaveBeenCalled();
    expect(results).toEqual([]);
  });
});
