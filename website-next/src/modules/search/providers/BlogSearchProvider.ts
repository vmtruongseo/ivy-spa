import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';

export class BlogSearchProvider implements SearchProvider {
  name = 'Blogs';
  collection = 'blogs';
  requiredPermission = undefined;

  async search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    const payload = await getPayload({ config });
    
    const where: any = {
      or: [
        { 'title.vi': { like: query } },
        { 'title.en': { like: query } },
      ]
    };

    const results = await payload.find({
      collection: 'blogs',
      where,
      limit: 5,
      user: user || undefined,
      overrideAccess: false,
      locale: 'all',
    });

    return results.docs.map((doc: any) => {
      const title = doc.title?.vi || doc.title?.en || 'Blog Post';
      const excerpt = doc.excerpt?.vi || doc.excerpt?.en || '';
      
      return {
        id: doc.id,
        title,
        subtitle: excerpt.substring(0, 50) + '...',
        url: `/blog/${doc.slug}`,
        type: 'article',
        score: 5, // Lower score than services
      };
    });
  }
}
