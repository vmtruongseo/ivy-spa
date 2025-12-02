import { getPayloadClient } from '@/lib/payload';
import type { Location } from '@/types/global';

export async function getLocations(): Promise<Location[]> {
  const payload = await getPayloadClient();
  
  try {
    const locations = await payload.find({
      collection: 'locations',
      depth: 1,
      pagination: false,
      locale: 'all',
    });

    return locations.docs as unknown as Location[];
  } catch (error) {
    console.error('Failed to fetch locations:', error);
    return [];
  }
}
