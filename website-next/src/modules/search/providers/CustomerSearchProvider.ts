import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';
import { createFuzzyRegex } from '../utils/textProcessor';

export class CustomerSearchProvider implements SearchProvider {
  name = 'Customers';
  collection = 'customers';
  requiredPermission = 'crm:customers:read';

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
    // Strict Context Boundary
    if (context !== 'admin') return [];

    const payload = await getPayload({ config });
    
    const isAccuracyMode = options?.mode === 'accuracy';
    const limit = options?.limit || 5;
    const page = options?.page || 1;

    // const searchPattern = isAccuracyMode ? createFuzzyRegex(query).source : query;
    // const operator = isAccuracyMode ? 'regex' : 'like';

    // Temporary Fix: Use 'like' operator as 'regex' is returning all documents
    const searchPattern = query;
    const operator = 'like';

    const where: any = {
      or: [
        { fullName: { [operator]: searchPattern } },
        { phone: { [operator]: searchPattern } },
        { email: { [operator]: searchPattern } },
      ]
    };

    const results = await payload.find({
      collection: 'customers',
      where,
      limit,
      page,
      user: user || undefined,
      overrideAccess: false, // CRITICAL: Enforce Payload's Access Control (Branch filtering)
    });

    return results.docs.map((doc: any) => ({
      id: doc.id,
      title: doc.fullName,
      subtitle: `${doc.phone} • ${doc.email || 'No email'}`,
      url: `/webapp/customers/${doc.id}`,
      type: 'customer',
      score: 20,
      metadata: doc,
    }));
  }
}
