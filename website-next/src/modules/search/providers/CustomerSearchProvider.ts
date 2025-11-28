import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';

export class CustomerSearchProvider implements SearchProvider {
  name = 'Customers';
  collection = 'customers';
  requiredPermission = 'crm:customers:read';

  async search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    // Strict Context Boundary
    if (context !== 'admin') return [];

    const payload = await getPayload({ config });
    
    const where: any = {
      or: [
        { fullName: { like: query } },
        { phone: { like: query } },
        { email: { like: query } },
      ]
    };

    const results = await payload.find({
      collection: 'customers',
      where,
      limit: 5,
      user: user || undefined,
      overrideAccess: false, // CRITICAL: Enforce Payload's Access Control (Branch filtering)
    });

    return results.docs.map((doc: any) => ({
      id: doc.id,
      title: doc.fullName,
      subtitle: `${doc.phone} • ${doc.email || 'No email'}`,
      url: `/admin/collections/customers/${doc.id}`,
      type: 'customer',
      score: 20,
    }));
  }
}
