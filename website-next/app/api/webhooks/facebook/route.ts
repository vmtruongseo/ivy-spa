import { ChannelFactory } from '@/modules/support/adapters/ChannelFactory'
import { ChatService } from '@/modules/support/services/ChatService'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const adapter = ChannelFactory.getAdapter('facebook')
    
    // 1. Validate Request
    const isValid = await adapter.validateRequest(req)
    if (!isValid) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // 2. Normalize Payload
    const message = await adapter.normalizePayload(req)
    if (!message) {
      return new NextResponse('Event received', { status: 200 })
    }

    // 3. Process Message
    await ChatService.handleIncomingMessage('facebook', message)

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('Facebook Webhook Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

export async function GET(req: Request) {
  // Facebook Webhook Verification
  const { searchParams } = new URL(req.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  if (mode === 'subscribe' && token === process.env.FB_VERIFY_TOKEN) {
    return new NextResponse(challenge)
  }
  
  return new NextResponse('Forbidden', { status: 403 })
}
