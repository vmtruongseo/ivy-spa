import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function GET() {
  try {
    const payload = await getPayloadClient()
    
    const sessions = await payload.find({
      collection: 'chat-sessions',
      sort: '-updatedAt',
      depth: 1,
    })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error('Get Sessions Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, status, assignedTo } = body

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    const payload = await getPayloadClient()
    
    const updatedSession = await payload.update({
      collection: 'chat-sessions',
      id,
      data: {
        status,
        assignedAgent: assignedTo
      }
    })

    return NextResponse.json(updatedSession)
  } catch (error) {
    console.error('Update Session Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
