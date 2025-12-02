import { NextResponse } from 'next/server'
import { ZaloAdapter } from '@/src/modules/support/adapters/ZaloAdapter'
import { ChatService } from '@/src/modules/support/services/ChatService'

export async function POST(req: Request) {
  try {
    const adapter = new ZaloAdapter()

    // 1. Validate
    if (!adapter.validateRequest(req)) {
      return NextResponse.json({ error: 'Invalid Signature' }, { status: 401 })
    }

    // 2. Normalize
    const message = await adapter.normalizePayload(req)

    // 3. Process
    await ChatService.handleIncomingMessage('zalo', message)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Zalo Webhook Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  // Zalo OA verification (if needed)
  return NextResponse.json({ message: 'Zalo Webhook Endpoint' })
}
