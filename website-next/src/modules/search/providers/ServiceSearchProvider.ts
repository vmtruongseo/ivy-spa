import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';

export class ServiceSearchProvider implements SearchProvider {
  name = 'Services';
  collection = 'services';
  requiredPermission = undefined;

  async search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    const payload = await getPayload({ config });
    
    const where: any = {
      or: [
        { 'name.vi': { like: query } },
        { 'name.en': { like: query } },
      ]
    };

    const results = await payload.find({
      collection: 'services',
      where,
      limit: 5,
      user: user || undefined,
      overrideAccess: false,
      locale: 'all', // Get all locales to handle display logic
    });

    return results.docs.map((doc: any) => {
      // Prefer VI, fallback to EN
      const title = doc.name?.vi || doc.name?.en || 'Service';
      // Category might be populated or ID. If populated and localized:
      const categoryName = doc.category?.name?.vi || doc.category?.name?.en || 'Service';
      
      return {
        id: doc.id,
        title,
        subtitle: categoryName,
        url: `/services/${doc.slug}`,
        type: 'service',
        score: 10,
      };
    });
  }
}
