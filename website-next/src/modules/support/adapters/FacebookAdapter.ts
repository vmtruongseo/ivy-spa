import { ChannelAdapter, IncomingMessage } from './BaseAdapter'
import { ChatSession } from '@/payload-types'

export class FacebookAdapter implements ChannelAdapter {
  private pageAccessToken: string
  private appSecret: string

  constructor() {
    this.pageAccessToken = process.env.FB_PAGE_ACCESS_TOKEN || ''
    this.appSecret = process.env.FB_APP_SECRET || ''
  }

  validateRequest(req: Request): boolean {
    // TODO: Implement Facebook signature validation (X-Hub-Signature-256)
    return true
  }

  async normalizePayload(req: Request): Promise<IncomingMessage> {
    const body = await req.json()
    
    // Facebook Webhook structure
    // object: "page", entry: [{ messaging: [{ sender: { id: "..." }, message: { text: "..." } }] }]
    
    const messaging = body.entry?.[0]?.messaging?.[0]
    if (!messaging) {
      throw new Error('Invalid Facebook payload')
    }

    return {
      content: messaging.message?.text || '[Non-text message]',
      senderId: messaging.sender?.id,
      senderName: 'Facebook User',
      attachments: messaging.message?.attachments || []
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    if (!this.pageAccessToken) {
      console.error('Facebook Page Access Token is missing')
      return
    }

    if (!session.externalId) {
      console.error('Session missing externalId (Facebook PSID)')
      return
    }

    // Call Facebook Graph API
    // POST https://graph.facebook.com/v18.0/me/messages
    console.log(`[FacebookAdapter] Sending message to ${session.externalId}: ${content}`)

    try {
      const response = await fetch(`https://graph.facebook.com/v18.0/me/messages?access_token=${this.pageAccessToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: { id: session.externalId },
          message: { text: content }
        })
      })

      const data = await response.json()
      if (data.error) {
        console.error('Facebook API Error:', data.error)
        throw new Error(`Facebook API Error: ${data.error.message}`)
      }
    } catch (error) {
      console.error('Failed to send Facebook message:', error)
      throw error
    }
  }
}
