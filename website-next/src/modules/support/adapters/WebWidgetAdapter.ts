import { ChannelAdapter, IncomingMessage } from './BaseAdapter'
import { ChatSession } from '@/payload-types'

export class WebWidgetAdapter implements ChannelAdapter {
  async normalizePayload(req: Request): Promise<IncomingMessage> {
    // Web widget messages usually come via specific API endpoints, 
    // but if they came via a generic webhook, we'd parse them here.
    const body = await req.json()
    return {
      content: body.content,
      senderId: body.senderId || 'guest',
      senderName: body.senderName
    }
  }

  async sendMessage(session: ChatSession, content: string): Promise<void> {
    // For Web Widget, we don't need to "send" anywhere.
    // The message is saved to the DB by ChatService, and the client polls for it.
    // In a real-time setup, we would emit a Socket.IO event here.
    console.log(`[WebWidget] Message for session ${session.id}: ${content}`)
    return Promise.resolve()
  }

  validateRequest(req: Request): boolean {
    // Assume internal API requests are validated by Next.js middleware/auth
    return true
  }
}
