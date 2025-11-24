import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const type = body.type || 'pre-treatment'; // 'pre-treatment' or 'after-care'
    
    const payload = await getPayloadClient();
    
    // 1. Get Booking
    const booking = await payload.findByID({
        collection: 'bookings',
        id,
    });
    
    if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    
    // 2. Get Service IDs
    let serviceIds: string[] = [];
    if (Array.isArray(booking.service)) {
        serviceIds = booking.service.map((s: any) => (typeof s === 'string' ? s : s.id));
    } else if (booking.service) {
        const s: any = booking.service;
        serviceIds = [typeof s === 'string' ? s : s.id];
    }
    
    // 3. Find Instructions
    // We want instructions that match the service OR match the category of the service (if we had category info easily)
    // For now, let's match by service.
    const instructions = await payload.find({
        collection: 'treatment-instructions',
        where: {
            and: [
                { type: { equals: type } },
                { service: { in: serviceIds } }
            ]
        }
    });
    
    if (instructions.docs.length === 0) {
        return NextResponse.json({ message: 'No specific instructions found for this service', sent: false });
    }
    
    // 4. "Send" (Mock for now)
    // TODO: Integrate with Email Service (Resend/SendGrid)
    console.log(`[Mock Email] Sending ${type} instructions to customer ${booking.customer} for booking ${id}`);
    console.log(`Instructions: ${instructions.docs.map(d => d.title).join(', ')}`);
    
    return NextResponse.json({ success: true, count: instructions.docs.length, sent: true });
    
  } catch (error) {
    console.error('Error sending instructions:', error);
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
