import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const serviceId = searchParams.get('serviceId');

    if (!serviceId) {
      return NextResponse.json({ error: 'Service ID is required' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    const aftercare = await payload.find({
      collection: 'instructions',
      where: {
        and: [
          { relatedServices: { equals: serviceId } },
          { type: { equals: 'post-treatment' } },
        ],
      },
    });

    if (aftercare.docs.length === 0) {
        return NextResponse.json({ message: 'No aftercare guide found' }, { status: 404 });
    }

    return NextResponse.json(aftercare.docs[0]);
  } catch (error) {
    console.error('Error fetching aftercare:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
