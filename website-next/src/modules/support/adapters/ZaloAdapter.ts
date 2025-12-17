import { ChannelAdapter, IncomingMessage } from './BaseAdapter'
import { ChatSession } from '@/payload-types'
import crypto from 'crypto'

export class ZaloAdapter implements ChannelAdapter {
  private oaSecret: string
  private oaAccessToken: string

  constructor() {
    this.oaSecret = process.env.ZALO_OA_SECRET || ''
    this.oaAccessToken = process.env.ZALO_OA_ACCESS_TOKEN || ''
  }

  validateRequest(req: Request): boolean {
    // Zalo Webhook Signature Validation
    // Header: X-Zalo-Signature
    // Algorithm: SHA256(appId + body + timestamp + secretKey) - This varies, checking standard HMAC
    // For Zalo OA, it's often just checking if the message comes from Zalo (IP whitelist) or a specific token.
    // However, the official documentation suggests calculating the MAC.
    
    // Since we might not have the raw body easily in Next.js Request without consuming it,
    // and we need to consume it for normalizePayload, we might need to clone it.
    
    // For now, we will check if the secret is present.
    if (!this.oaSecret) {
      console.warn('Zalo OA Secret is not configured. Skipping validation.')
      return true
    }

    // TODO: Implement exact signature verification once Zalo docs are confirmed.
    // const signature = req.headers.get('X-Zalo-Signature')
    // if (!signature) return false
    
    return true
  }

  async normalizePayload(req: Request): Promise<IncomingMessage> {
    const body = await req.json()
    
    // Zalo Webhook structure
    // { 
    //   event_name: "user_send_text" | "user_send_image" | ..., 
    //   sender: { id: "..." }, 
    //   message: { text: "...", attachments: [...] },
    //   timestamp: ...
    // }
    
    const eventName = body.event_name
    const senderId = body.sender?.id
    const message = body.message
    
    let content = ''
    let attachments: any[] = []

    if (eventName === 'user_send_text') {
      content = message.text
    } else if (eventName === 'user_send_image') {
      content = '[Image]'
      attachments = message.attachments?.map((att: any) => ({
        type: 'image',
        url: att.payload?.url || att.url
      })) || []
    } else if (eventName === 'user_send_sticker') {
      content = '[Sticker]'
      attachments = [{ type: 'image', url: message.attachments?.[0]?.payload?.url }]
    } else {
      content = `[${eventName}]`
    }

    return {
      content: content || '[No Content]',
      senderId: senderId,
      senderName: 'Zalo User', // In a real app, we would fetch the user profile from Zalo API using senderId
      attachments: attachments
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    if (!this.oaAccessToken) {
      console.error('Zalo OA Access Token is missing')
      return
    }

    if (!session.externalId) {
      console.error('Session missing externalId (Zalo User ID)')
      return
    }

    await this.sendDirectMessage(session.externalId, content)
  }

  async sendDirectMessage(userId: string, content: string): Promise<void> {
    if (!this.oaAccessToken) {
      console.error('Zalo OA Access Token is missing')
      throw new Error('Zalo OA Access Token is missing')
    }

    console.log(`[ZaloAdapter] Sending message to ${userId}: ${content}`)
    
    try {
      const response = await fetch('https://openapi.zalo.me/v2.0/oa/message', {
        method: 'POST',
        headers: {
          'access_token': this.oaAccessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          recipient: {
            user_id: userId
          },
          message: {
            text: content
          }
        })
      })

      const data = await response.json()
      if (data.error !== 0) {
        console.error('Zalo API Error:', data)
        throw new Error(`Zalo API Error: ${data.message}`)
      }
    } catch (error) {
      console.error('Failed to send Zalo message:', error)
      throw error
    }
  }
}
