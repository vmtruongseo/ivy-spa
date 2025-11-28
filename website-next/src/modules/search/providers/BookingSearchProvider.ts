import { getPayload } from 'payload';
import config from '@payload-config';
import { SearchProvider, SearchResult } from '../types';
import { User } from '@/payload-types';

export class BookingSearchProvider implements SearchProvider {
  name = 'Bookings';
  collection = 'bookings';
  requiredPermission = 'service-ops:bookings:read';

  async search(query: string, user: User | null, context: 'public' | 'admin'): Promise<SearchResult[]> {
    if (context !== 'admin') return [];

    const payload = await getPayload({ config });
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

    // If no valid search criteria, return empty (don't return all bookings)
    if (where.or.length === 0) return [];

    const results = await payload.find({
      collection: 'bookings',
      where,
      limit: 5,
      user: user || undefined,
      overrideAccess: false, // Enforce RLS
    });

    return results.docs.map((doc: any) => ({
      id: doc.id,
      title: `Booking: ${doc.status.toUpperCase()}`,
      subtitle: `${new Date(doc.startTime).toLocaleString()} - ${doc.customer?.fullName || 'Unknown Customer'}`,
      url: `/admin/collections/bookings/${doc.id}`,
      type: 'booking',
      score: 15,
    }));
  }
}
