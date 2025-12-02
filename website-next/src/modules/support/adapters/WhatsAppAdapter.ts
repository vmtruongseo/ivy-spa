import { ChannelAdapter, IncomingMessage } from './BaseAdapter'
import { ChatSession } from '@/payload-types'

export class WhatsAppAdapter implements ChannelAdapter {
  private apiToken: string
  private phoneNumberId: string

  constructor() {
    this.apiToken = process.env.WHATSAPP_API_TOKEN || ''
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || ''
  }

  validateRequest(req: Request): boolean {
    // TODO: Implement WhatsApp signature validation (X-Hub-Signature-256)
    return true
  }

  async normalizePayload(req: Request): Promise<IncomingMessage> {
    const body = await req.json()
    
    // WhatsApp Cloud API Webhook structure
    // entry: [{ changes: [{ value: { messages: [{ from: "...", text: { body: "..." } }] } }] }]
    
    const change = body.entry?.[0]?.changes?.[0]?.value
    const message = change?.messages?.[0]
    const contact = change?.contacts?.[0]

    if (!message) {
      throw new Error('Invalid WhatsApp payload')
    }

    return {
      content: message.text?.body || '[Non-text message]',
      senderId: message.from, // Phone number
      senderName: contact?.profile?.name || 'WhatsApp User',
      attachments: [] // TODO: Handle media
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    if (!this.apiToken || !this.phoneNumberId) {
      console.error('WhatsApp API credentials missing')
      return
    }

    if (!session.externalId) {
      console.error('Session missing externalId (Phone Number)')
      return
    }

    console.log(`[WhatsAppAdapter] Sending message to ${session.externalId}: ${content}`)

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: session.externalId,
          type: 'text',
          text: { body: content }
        })
      })

      const data = await response.json()
      if (data.error) {
        console.error('WhatsApp API Error:', data.error)
        throw new Error(`WhatsApp API Error: ${data.error.message}`)
      }
    } catch (error) {
      console.error('Failed to send WhatsApp message:', error)
      throw error
    }
  }
}
