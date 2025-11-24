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

    const forms = await payload.find({
      collection: 'consent-forms',
      where: {
        relatedServices: {
          contains: serviceId,
        },
      },
    });

    return NextResponse.json(forms.docs);
  } catch (error) {
    console.error('Error fetching consent forms:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
