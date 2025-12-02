import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { auth } from '@/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { participantId } = body

    if (!participantId) {
      return NextResponse.json({ error: 'Participant ID is required' }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // 1. Find current staff profile
    const staffQuery = await payload.find({
      collection: 'staff',
      where: {
        email: { equals: session.user.email }
      },
      limit: 1
    })

    if (staffQuery.docs.length === 0) {
      return NextResponse.json({ error: 'Staff profile not found for current user' }, { status: 404 })
    }

    const currentStaffId = staffQuery.docs[0].id

    // 2. Check for existing session
    const existingSessions = await payload.find({
      collection: 'internal-chats',
      where: {
        and: [
          { type: { equals: 'direct' } },
          { participants: { equals: currentStaffId } },
          { participants: { equals: participantId } }
        ]
      },
      limit: 1
    })

    if (existingSessions.docs.length > 0) {
      return NextResponse.json(existingSessions.docs[0])
    }

    // 3. Create new session
    const newSession = await payload.create({
      collection: 'internal-chats',
      data: {
        type: 'direct',
        participants: [currentStaffId, participantId],
        lastMessage: 'Chat started',
        lastMessageAt: new Date().toISOString()
      }
    })

    return NextResponse.json(newSession)

  } catch (error) {
    console.error('Error creating internal chat:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
