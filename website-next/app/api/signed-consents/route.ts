import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, formId, signatureData, customerId } = body;

    if (!bookingId || !formId || !signatureData) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    // 1. Upload Signature Image
    // Convert base64 to buffer
    const base64Data = signatureData.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    const media = await payload.create({
      collection: 'media',
      data: {
        alt: `Signature for Booking ${bookingId}`,
      },
      file: {
        data: buffer,
        mimetype: 'image/png',
        name: `signature-${bookingId}-${formId}-${Date.now()}.png`,
        size: buffer.length,
      },
    });

    // 2. Get Form Content Snapshot
    const form = await payload.findByID({
      collection: 'consent-forms',
      id: formId,
    });

    // 3. Create Signed Consent Record
    const consentData: any = {
        booking: bookingId,
        template: formId,
        contentSnapshot: form.content,
        signature: media.id,
        signedAt: new Date().toISOString(),
    };

    if (customerId) {
        consentData.customer = customerId;
    }

    const signedConsent = await payload.create({
      collection: 'signed-consents',
      data: consentData,
    });

    return NextResponse.json(signedConsent);
  } catch (error) {
    console.error('Error saving signed consent:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
