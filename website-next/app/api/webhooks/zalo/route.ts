import { ChannelFactory } from '@/modules/support/adapters/ChannelFactory'
import { ChatService } from '@/modules/support/services/ChatService'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const adapter = ChannelFactory.getAdapter('zalo')
    
    // 1. Validate Request
    const isValid = await adapter.validateRequest(req)
    if (!isValid) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // 2. Normalize Payload
    const message = await adapter.normalizePayload(req)
    if (!message) {
      // Zalo might send events that are not messages (e.g. seen, received)
      return new NextResponse('Event received', { status: 200 })
    }

    // 3. Process Message
    await ChatService.handleIncomingMessage('zalo', message)

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('Zalo Webhook Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

export async function GET(req: Request) {
  // Zalo OA verification challenge (if needed)
  const { searchParams } = new URL(req.url)
  const challenge = searchParams.get('challenge')
  if (challenge) {
    return new NextResponse(challenge)
  }
  return new NextResponse('Zalo Webhook Endpoint')
}
