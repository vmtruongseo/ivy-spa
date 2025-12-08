import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';
import { createFuzzyRegex } from '../utils/textProcessor';

export class BlogSearchProvider implements SearchProvider {
  name = 'Blogs';
  collection = 'blogs';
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
    
    const isAccuracyMode = options?.mode === 'accuracy';
    const limit = options?.limit || 5;
    const page = options?.page || 1;

    const searchPattern = isAccuracyMode ? createFuzzyRegex(query) : query;
    const operator = isAccuracyMode ? 'regex' : 'like';

    const where: any = {
      or: [
        { 'title.vi': { [operator]: searchPattern } },
        { 'title.en': { [operator]: searchPattern } },
      ]
    };

    const results = await payload.find({
      collection: 'posts',
      where,
      limit,
      page,
      user: user || undefined,
      overrideAccess: false,
      locale: 'all',
    });

    return results.docs.map((doc: any) => {
      const title = doc.title?.vi || doc.title?.en || 'Blog Post';
      const excerpt = doc.excerpt?.vi || doc.excerpt?.en || '';
      
      // Context-aware URL generation
      const url = context === 'admin' 
        ? `/webapp/marketing/blogs/${doc.id}` 
        : `/blog/${doc.slug}`;

      return {
        id: doc.id,
        title,
        subtitle: excerpt.substring(0, 50) + '...',
        url,
        type: 'article',
        score: 5, // Lower score than services
      };
    });
  }
}
