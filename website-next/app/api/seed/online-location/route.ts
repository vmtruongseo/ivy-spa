import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function GET() {
  try {
    const payload = await getPayloadClient();

    // Check if Online location exists
    const existing = await payload.find({
      collection: 'locations',
      where: {
        type: {
          equals: 'virtual'
        }
      }
    });

    if (existing.docs.length > 0) {
      return NextResponse.json({ message: 'Online location already exists', location: existing.docs[0] });
    }

    // Create Online location
    const newLocation = await payload.create({
      collection: 'locations',
      data: {
        name: 'Online Consultation',
        address: {
          full: 'Online'
        },
        phone: '1900 0000',
        email: 'online@ivy.com',
        type: 'virtual',
        coordinates: {
            lat: 0,
            lng: 0
        },
        amenities: [
            { icon: 'info', label: 'Virtual' }
        ],
        // image: { ... } // Optional
      } as any
    });

    return NextResponse.json({ message: 'Created Online location', location: newLocation });
  } catch (error: any) {
    console.error('Error seeding online location:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
