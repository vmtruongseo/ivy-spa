import { ChannelAdapter } from '@/src/modules/support/adapters/BaseAdapter'
import { ZaloAdapter } from '@/src/modules/support/adapters/ZaloAdapter'
import { FacebookAdapter } from '@/src/modules/support/adapters/FacebookAdapter'
import { ChatSession } from '@/payload-types'

export class ChannelFactory {
  static getAdapter(platform: 'zalo' | 'facebook' | 'web'): ChannelAdapter {
    switch (platform) {
      case 'zalo':
        return new ZaloAdapter()
      case 'facebook':
        return new FacebookAdapter()
      case 'web':
      default:
        return new WebAdapter()
    }
  }
}

class WebAdapter implements ChannelAdapter {
  validateRequest(req: Request): boolean {
    return true // Auth handled by Next.js/Payload
  }

  async normalizePayload(req: Request): Promise<any> {
    const body = await req.json()
    return {
      content: body.message,
      senderId: 'user', // In real app, get from auth context
      senderName: 'Web User'
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    console.log(`[WebAdapter] Message saved for session ${session.id}: ${content}`)
  }
}
