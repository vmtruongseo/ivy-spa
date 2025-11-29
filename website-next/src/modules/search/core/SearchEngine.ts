import { User } from '@/payload-types';
import { searchRegistry } from './SearchRegistry';
import { SearchResult } from '../types';
import { getPayload } from 'payload';
import config from '@payload-config';

// Temporary Permission Check Helper (until full RBAC module is ready)
const checkPermission = (user: User, permission: string): boolean => {
  if (!user || !user.roles) return false;
  const roles = (user.roles as any[]).map(r => typeof r === 'string' ? r : r.slug);
  
  // Super Admin has all permissions
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Mapping
  if (permission === 'crm:customers:read') {
    return roles.some(r => ['branch-manager', 'staff', 'receptionist', 'doctor'].includes(r));
  }
  if (permission === 'service-ops:bookings:read') {
    return roles.some(r => ['branch-manager', 'staff', 'receptionist'].includes(r));
  }

  return false;
};

export class SearchEngine {
  
  async execute(
    query: string, 
    user: User | null, 
    context: 'public' | 'admin',
    options?: {
      limit?: number;
      page?: number;
      type?: string; // Filter by provider name or type
    }
  ): Promise<SearchResult[]> {
    let providers = searchRegistry.getProviders();
    const results: SearchResult[] = [];

    // Filter by type if provided
    if (options?.type && options.type !== 'all') {
      providers = providers.filter(p => p.name.toLowerCase() === options.type?.toLowerCase() || p.collection === options.type);
    }

    // Fetch Search Settings
    let searchMode: 'accuracy' | 'performance' = 'accuracy';
    try {
      const payload = await getPayload({ config });
      const settings = await payload.findGlobal({ slug: 'general-settings' });
      if (settings.searchSettings?.mode) {
        searchMode = settings.searchSettings.mode;
      }
    } catch (e) {
      // Fallback to default if settings fail to load
    }

    // Security Boundary: Public Context
    if (context === 'public') {
      // Only allow specific public providers
      const publicAllowed = ['Services', 'Blogs'];
      
      const promises = providers
        .filter(p => publicAllowed.includes(p.name))
        .map(async (provider) => {
           try {
             return await provider.search(query, user, context, { 
               mode: searchMode,
               limit: options?.limit,
               page: options?.page
             });
           } catch (e) { 
             console.error(`Public search provider ${provider.name} failed:`, e);
             return [];
           }
        });

      const resultsArrays = await Promise.all(promises);
      results.push(...resultsArrays.flat());
      
      return results.sort((a, b) => b.score - a.score);
    }

    // Admin Context
    const adminPromises = providers.map(async (provider) => {
      // Layer 1: RBAC Check (Gatekeeper)
      if (provider.requiredPermission) {
        if (!user) return []; 
        
        if (!checkPermission(user, provider.requiredPermission)) {
          return [];
        }
      }

      try {
        // Layer 2: Payload Access Control (handled inside provider.search)
        return await provider.search(query, user, context, { 
          mode: searchMode,
          limit: options?.limit,
          page: options?.page
        });
      } catch (error) {
        console.error(`Search provider ${provider.name} failed:`, error);
        return [];
      }
    });

    const adminResults = await Promise.all(adminPromises);
    results.push(...adminResults.flat());

    // Priority Map for Admin Context (Business Operation Focus)
    const TYPE_PRIORITY: Record<string, number> = {
      'booking': 100,  // Immediate Action
      'customer': 90,  // CRM
      'order': 80,     // Sales
      'service': 70,   // Reference
      'product': 60,   // Inventory
      'staff': 50,     // Management
      'article': 10    // Marketing (Low priority in Admin)
    };

    // Sort by score first, then by priority (if scores are equal or close)
    return results.sort((a, b) => {
      // 1. Primary Sort: Relevance Score
      const scoreDiff = b.score - a.score;
      if (scoreDiff !== 0) return scoreDiff;
      
      // 2. Secondary Sort: Business Priority (Admin Context Only)
      if (context === 'admin') {
        const priorityA = TYPE_PRIORITY[a.type] || 0;
        const priorityB = TYPE_PRIORITY[b.type] || 0;
        return priorityB - priorityA;
      }
      
      return 0;
    });
  }
}

export const searchEngine = new SearchEngine();
