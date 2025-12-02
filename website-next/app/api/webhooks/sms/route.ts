import { ChannelFactory } from '@/modules/support/adapters/ChannelFactory'
import { ChatService } from '@/modules/support/services/ChatService'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const adapter = ChannelFactory.getAdapter('sms')
    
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
    await ChatService.handleIncomingMessage('sms', message)

    // Twilio expects TwiML response, or empty XML
    return new NextResponse('<Response></Response>', { 
      status: 200,
      headers: { 'Content-Type': 'text/xml' }
    })
  } catch (error) {
    console.error('SMS Webhook Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
