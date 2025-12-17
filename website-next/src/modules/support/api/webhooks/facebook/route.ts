import { NextResponse } from 'next/server'
import { FacebookAdapter } from '@/src/modules/support/adapters/FacebookAdapter'
import { ChatService } from '@/src/modules/support/services/ChatService'

export async function POST(req: Request) {
  try {
    const adapter = new FacebookAdapter()

    // 1. Validate (TODO: Implement signature check in Adapter)
    // if (!adapter.validateRequest(req)) {
    //   return NextResponse.json({ error: 'Invalid Signature' }, { status: 401 })
    // }

    // 2. Normalize
    const message = await adapter.normalizePayload(req)

    // 3. Process
    await ChatService.handleIncomingMessage('facebook', message)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Facebook Webhook Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  const VERIFY_TOKEN = process.env.FB_VERIFY_TOKEN || 'ivy_spa_verify_token'

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED')
      return new NextResponse(challenge, { status: 200 })
    } else {
      return new NextResponse('Forbidden', { status: 403 })
    }
  }

  return new NextResponse('Bad Request', { status: 400 })
}
