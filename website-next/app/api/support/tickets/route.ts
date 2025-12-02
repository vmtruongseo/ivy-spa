
import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function GET() {
  try {
    const payload = await getPayloadClient()
    
    const tickets = await payload.find({
      collection: 'contact-submissions',
      sort: '-createdAt',
      depth: 1,
    })

    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Get Tickets Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const payload = await getPayloadClient()
    
    const newTicket = await payload.create({
      collection: 'contact-submissions',
      data: body
    })

    return NextResponse.json(newTicket)
  } catch (error) {
    console.error('Create Ticket Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, status, priority, assignedAgent } = body

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    const payload = await getPayloadClient()
    
    const updatedTicket = await payload.update({
      collection: 'contact-submissions',
      id,
      data: {
        status,
        priority,
        assignedAgent
      }
    })

    return NextResponse.json(updatedTicket)
  } catch (error) {
    console.error('Update Ticket Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
