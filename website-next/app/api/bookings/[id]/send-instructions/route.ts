import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const type = body.type; // 'pre-treatment' or 'after-care'
    
    const payload = await getPayloadClient();
    
    // Map API type to Task type
    let taskType: 'confirmation' | 'aftercare' | 'review';
    if (type === 'pre-treatment') taskType = 'confirmation';
    else if (type === 'after-care') taskType = 'aftercare';
    else if (type === 'review') taskType = 'review';
    else return NextResponse.json({ error: 'Invalid type' }, { status: 400 });

    // Queue the job
    await payload.jobs.queue({
      task: 'sendBookingEmail',
      input: {
        bookingId: id,
        type: taskType,
      },
    });
    
    return NextResponse.json({ success: true, queued: true });
    
  } catch (error) {
    console.error('Error queuing instructions:', error);
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
