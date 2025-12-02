import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function POST(req: Request) {
  try {
    const { ticketId, content, staffId } = await req.json()
    const payload = await getPayloadClient()

    // 1. Fetch Ticket to get customer email
    const ticket = await payload.findByID({
      collection: 'contact-submissions',
      id: ticketId
    })

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    // 2. Update Ticket with Reply
    await payload.update({
      collection: 'contact-submissions',
      id: ticketId,
      data: {
        status: 'contacted', // Auto update status
        replies: [
          ...(ticket.replies || []),
          {
            content,
            sender: staffId,
            sentAt: new Date().toISOString()
          }
        ]
      }
    })

    // 3. Send Email
    try {
      await payload.sendEmail({
        to: ticket.email,
        subject: `Re: ${ticket.name} - IVY Beauty & Spa Support`,
        html: `
          <p>Dear ${ticket.name},</p>
          <p>${content}</p>
          <br/>
          <p>Best regards,</p>
          <p>IVY Beauty & Spa Team</p>
        `
      })
    } catch (emailError) {
      console.error('Failed to send email:', emailError)
      // Don't fail the request if email fails, but log it
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Ticket Reply Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
