import { ChatSession } from '@/payload-types'

export interface IncomingMessage {
  content: string
  senderId: string
  senderName?: string
  attachments?: any[]
}

export interface ChannelAdapter {
  normalizePayload(req: Request): Promise<IncomingMessage>
  sendMessage(session: ChatSession, content: string): Promise<void>
  validateRequest(req: Request): boolean
}
