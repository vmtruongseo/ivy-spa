import { ChannelAdapter, IncomingMessage } from './BaseAdapter'
import { ChatSession } from '@/payload-types'

export class SMSAdapter implements ChannelAdapter {
  private accountSid: string
  private authToken: string
  private fromNumber: string

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || ''
    this.authToken = process.env.TWILIO_AUTH_TOKEN || ''
    this.fromNumber = process.env.TWILIO_FROM_NUMBER || ''
  }

  validateRequest(req: Request): boolean {
    // TODO: Implement Twilio signature validation (X-Twilio-Signature)
    return true
  }

  async normalizePayload(req: Request): Promise<IncomingMessage> {
    // Twilio sends form-urlencoded data
    const formData = await req.formData()
    const body = formData.get('Body') as string
    const from = formData.get('From') as string
    
    if (!body || !from) {
      throw new Error('Invalid Twilio payload')
    }

    return {
      content: body,
      senderId: from, // Phone number
      senderName: 'SMS User',
      attachments: []
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      console.error('Twilio credentials missing')
      return
    }

    if (!session.externalId) {
      console.error('Session missing externalId (Phone Number)')
      return
    }

    console.log(`[SMSAdapter] Sending message to ${session.externalId}: ${content}`)

    try {
      // Basic Auth for Twilio
      const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64')
      
      const params = new URLSearchParams()
      params.append('To', session.externalId)
      params.append('From', this.fromNumber)
      params.append('Body', content)

      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
      })

      if (!response.ok) {
        const data = await response.json()
        console.error('Twilio API Error:', data)
        throw new Error(`Twilio API Error: ${data.message}`)
      }
    } catch (error) {
      console.error('Failed to send SMS:', error)
      throw error
    }
  }
}
