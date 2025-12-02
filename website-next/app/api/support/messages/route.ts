import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
    }

    const payload = await getPayloadClient()
    
    try {
      const messages = await payload.find({
        collection: 'chat-messages',
        where: {
          session: { equals: sessionId }
        },
        sort: 'createdAt',
      })
      return NextResponse.json(messages)
    } catch (dbError) {
      console.error('Payload Find Error:', dbError)
      // Return empty list instead of 500 if session not found or invalid format
      return NextResponse.json({ docs: [] })
    }
  } catch (error) {
    console.error('Get Messages Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

import { ChatService } from '@/modules/support/services/ChatService'

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayloadClient()
    const user = await payload.auth(req) // Check if user is authenticated

    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const body = await req.json()
    const { sessionId, content, isInternal } = body

    if (!sessionId || !content) {
      return NextResponse.json({ error: 'Session ID and Content are required' }, { status: 400 })
    }

    let message;
    if (isInternal) {
      // Just save internal note
      message = await payload.create({
        collection: 'chat-messages',
        data: {
          session: sessionId,
          senderType: 'agent',
          senderName: (user as any).name || 'Support Agent',
          content: content,
          isInternal: true,
          readAt: new Date().toISOString()
        }
      })
    } else {
      // Send via Adapter
      message = await ChatService.sendOutboundMessage(sessionId, content, (user as any).id as string)
    }

    return NextResponse.json(message)
  } catch (error) {
    console.error('Send Reply Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
