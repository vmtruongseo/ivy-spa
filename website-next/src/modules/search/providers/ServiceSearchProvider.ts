import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';
import { createFuzzyRegex } from '../utils/textProcessor';

export class ServiceSearchProvider implements SearchProvider {
  name = 'Services';
  collection = 'services';
  requiredPermission = undefined;

  async search(
    query: string, 
    user: User | null, 
    context: 'public' | 'admin', 
    options?: { 
      mode?: 'accuracy' | 'performance';
      limit?: number;
      page?: number;
    }
  ): Promise<SearchResult[]> {
    const payload = await getPayload({ config });
    
    const mode = options?.mode || 'accuracy';
    const limit = options?.limit || 5;
    const page = options?.page || 1;

    let where: any = {};

    if (mode === 'accuracy') {
      // Use fuzzy regex for better Vietnamese matching
      const fuzzyRegex = createFuzzyRegex(query);
      where = {
        or: [
          { 'name.vi': { regex: fuzzyRegex } }, 
          { 'name.en': { like: query } }, 
        ]
      };
    } else {
      // Performance mode: Simple like
      where = {
        or: [
          { 'name.vi': { like: query } },
          { 'name.en': { like: query } },
        ]
      };
    }

    const results = await payload.find({
      collection: 'services',
      where,
      limit,
      page,
      user: user || undefined,
      overrideAccess: false,
      locale: 'all', // Get all locales to handle display logic
    });

    return results.docs.map((doc: any) => {
      // Prefer VI, fallback to EN
      const title = doc.name?.vi || doc.name?.en || 'Service';
      // Category might be populated or ID. If populated and localized:
      const categoryName = doc.category?.name?.vi || doc.category?.name?.en || 'Service';
      
      // Context-aware URL generation
      const url = context === 'admin' 
        ? `/webapp/services/${doc.id}` 
        : `/services/${doc.slug}`;

      return {
        id: doc.id,
        title,
        subtitle: categoryName,
        url,
        type: 'service',
        score: 10,
      };
    });
  }
}
