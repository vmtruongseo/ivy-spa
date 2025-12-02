import { NextResponse } from 'next/server';
import { ZaloAdapter } from '@/modules/support/adapters/ZaloAdapter';
import { ChatService } from '@/modules/support/services/ChatService';

export async function POST(req: Request) {
  try {
    const adapter = new ZaloAdapter();

    // 1. Validate Request (Signature)
    if (!adapter.validateRequest(req)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // 2. Normalize Payload
    const message = await adapter.normalizePayload(req);

    // 3. Process Message
    // Only process if it has content (ignore delivery reports, etc. for now)
    if (message.content || (message.attachments && message.attachments.length > 0)) {
      await ChatService.handleIncomingMessage('zalo', message);
    }

    return NextResponse.json({ message: 'Received' }, { status: 200 });
  } catch (error) {
    console.error('Error processing Zalo webhook:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  // Zalo Webhook Verification (if needed)
  // Some platforms require a GET request to verify the webhook URL
  return NextResponse.json({ message: 'Zalo Webhook Endpoint' });
}
