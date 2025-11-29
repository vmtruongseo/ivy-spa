import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';
import { createFuzzyRegex } from '../utils/textProcessor';

export class BookingSearchProvider implements SearchProvider {
  name = 'Bookings';
  collection = 'bookings';
  requiredPermission = 'service-ops:bookings:read';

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
    if (context !== 'admin') return [];

    const payload = await getPayload({ config });
    const limit = options?.limit || 5;
    const page = options?.page || 1;
    const where: any = { or: [] };

    // 1. ID Search (Exact match for MongoDB ID)
    if (query.match(/^[0-9a-fA-F]{24}$/)) {
        where.or.push({ id: { equals: query } });
    }

    // 2. Status Search (Exact match)
    const statuses = ['pending', 'confirmed', 'checked-in', 'in-service', 'completed', 'cancelled', 'no-show'];
    if (statuses.includes(query.toLowerCase())) {
        where.or.push({ status: { equals: query.toLowerCase() } });
    }

    // 3. Customer Name Search (Fuzzy)
    const isAccuracyMode = options?.mode === 'accuracy';
    const searchPattern = isAccuracyMode ? createFuzzyRegex(query) : query;
    const operator = isAccuracyMode ? 'regex' : 'like';
    
    // Search by customer name (relationship)
    where.or.push({ 'customer.fullName': { [operator]: searchPattern } });

    // If no valid search criteria (and not searching customer), return empty? 
    // Actually, we always search customer name now, so where.or will not be empty.
    
    const results = await payload.find({
      collection: 'bookings',
      where,
      limit,
      page,
      user: user || undefined,
      overrideAccess: false, // Enforce RLS
    });

    return results.docs.map((doc: any) => ({
      id: doc.id,
      title: `Booking: ${doc.status.toUpperCase()}`,
      subtitle: `${new Date(doc.startTime).toLocaleString()} - ${doc.customer?.fullName || 'Unknown Customer'}`,
      url: `/webapp/bookings/${doc.id}`,
      type: 'booking',
      score: 15,
    }));
  }
}
