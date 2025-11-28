import { User } from '@/payload-types';
import { searchRegistry } from './SearchRegistry';
import { SearchResult } from '../types';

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
  
  async execute(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    const providers = searchRegistry.getProviders();
    const results: SearchResult[] = [];

    // Security Boundary: Public Context
    if (context === 'public') {
      // Only allow specific public providers
      const publicAllowed = ['Services', 'Blogs'];
      for (const provider of providers) {
        if (publicAllowed.includes(provider.name)) {
           try {
             const providerResults = await provider.search(query, user, context);
             results.push(...providerResults);
           } catch (e) { console.error(e); }
        }
      }
      return results.sort((a, b) => b.score - a.score);
    }

    // Admin Context
    for (const provider of providers) {
      // Layer 1: RBAC Check (Gatekeeper)
      if (provider.requiredPermission) {
        if (!user) continue; 
        
        if (!checkPermission(user, provider.requiredPermission)) {
          continue;
        }
      }

      try {
        // Layer 2: Payload Access Control (handled inside provider.search)
        const providerResults = await provider.search(query, user, context);
        results.push(...providerResults);
      } catch (error) {
        console.error(`Search provider ${provider.name} failed:`, error);
        // Graceful degradation: continue to next provider
      }
    }

    // Sort by score
    return results.sort((a, b) => b.score - a.score);
  }
}

export const searchEngine = new SearchEngine();
