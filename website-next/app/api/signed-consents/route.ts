import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, formId, signatureData, customerId, answers } = body;

    if (!bookingId || !formId || !signatureData) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const payload = await getPayloadClient();

    // Capture Audit Metadata
    const ip = req.headers.get('x-forwarded-for') || (req as any).ip || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    // 1. Upload Signature Image
    // Convert base64 to buffer
    const base64Data = signatureData.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Calculate SHA-256 Hash for Integrity
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');

    const media = await payload.create({
      collection: 'media',
      data: {
        alt: `Signature for Booking ${bookingId}`,
        isPrivate: true, // Secure the signature image
      } as any, // Cast to any to bypass type check if types aren't regenerated yet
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
        templateVersion: form.version, // Save the version
        contentSnapshot: form.content,
        intakeFieldsSnapshot: form.intakeFields, // Snapshot the questions structure
        signature: media.id,
        signatureHash: hash,
        signedAt: new Date().toISOString(),
        medicalHistoryAnswers: answers,
        ipAddress: ip,
        userAgent: userAgent,
    };

    if (customerId) {
        consentData.customer = customerId;
    }

    await payload.create({
      collection: 'signed-consents',
      data: consentData,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving consent:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const bookingId = searchParams.get('bookingId');

  if (!bookingId) {
    return NextResponse.json({ error: 'Missing bookingId' }, { status: 400 });
  }

  const payload = await getPayloadClient();
  
  try {
    const result = await payload.find({
      collection: 'signed-consents',
      where: {
        booking: {
          equals: bookingId,
        },
      },
      depth: 1,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching signed consents:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
