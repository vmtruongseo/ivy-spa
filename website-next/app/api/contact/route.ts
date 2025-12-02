import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone, email, message, location, service } = body;

    if (!name || !phone || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const payload = await getPayloadClient();

    await payload.create({
      collection: 'contact-submissions',
      data: {
        name,
        phone,
        email,
        message,
        location: location || undefined,
        service: service || undefined,
        status: 'new',
      },
    });

    return NextResponse.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
