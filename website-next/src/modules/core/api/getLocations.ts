import { getPayloadClient } from '@/lib/payload';
import { Location } from '@/payload-types';

export async function getLocations(): Promise<Location[]> {
  const payload = await getPayloadClient();
  
  try {
    const locations = await payload.find({
      collection: 'locations',
      depth: 1,
      pagination: false,
      locale: 'vi',
    });

    return locations.docs;
  } catch (error) {
    console.error('Failed to fetch locations:', error);
    return [];
  }
}
