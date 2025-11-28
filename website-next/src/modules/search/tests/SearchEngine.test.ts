import { SearchEngine } from '../core/SearchEngine';
import { SearchProvider, SearchResult } from '../types';
import { searchRegistry } from '../core/SearchRegistry';
import { User } from '@/payload-types';

// Mock Registry
jest.mock('../core/SearchRegistry', () => ({
  searchRegistry: {
    getProviders: jest.fn()
  }
}));

describe('SearchEngine', () => {
  let engine: SearchEngine;
  let mockPublicProvider: SearchProvider;
  let mockAdminProvider: SearchProvider;

  beforeEach(() => {
    engine = new SearchEngine();
    
    mockPublicProvider = {
      name: 'Services',
      collection: 'services',
      search: jest.fn().mockResolvedValue([{ id: '1', title: 'Service 1', score: 10 }])
    };

    mockAdminProvider = {
      name: 'Customers',
      collection: 'customers',
      requiredPermission: 'crm:customers:read',
      search: jest.fn().mockResolvedValue([{ id: '2', title: 'Customer 1', score: 20 }])
    };

    (searchRegistry.getProviders as jest.Mock).mockReturnValue([mockPublicProvider, mockAdminProvider]);
  });

  it('should only execute public providers in public context', async () => {
    const results = await engine.execute('test', null, 'public');
    
    expect(mockPublicProvider.search).toHaveBeenCalled();
    expect(mockAdminProvider.search).not.toHaveBeenCalled();
    expect(results).toHaveLength(1);
  });

  it('should execute allowed providers in admin context', async () => {
    const mockUser = { roles: ['branch-manager'] } as unknown as User;
    
    const results = await engine.execute('test', mockUser, 'admin');
    
    expect(mockPublicProvider.search).toHaveBeenCalled(); // Admin can see public stuff too? Usually yes, or maybe filtered.
    // In our implementation, we iterate all providers.
    expect(mockAdminProvider.search).toHaveBeenCalled();
    expect(results).toHaveLength(2);
  });

  it('should filter out providers if user lacks permission', async () => {
    const mockUser = { roles: ['guest'] } as unknown as User; // Guest has no permissions
    
    const results = await engine.execute('test', mockUser, 'admin');
    
    expect(mockAdminProvider.search).not.toHaveBeenCalled(); // Should be skipped by Gatekeeper
  });

  it('should handle provider errors gracefully', async () => {
    mockPublicProvider.search = jest.fn().mockRejectedValue(new Error('DB Error'));
    
    const results = await engine.execute('test', null, 'public');
    
    expect(results).toEqual([]); // Should return empty array, not crash
  });
});
