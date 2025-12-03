import { getPayload } from 'payload'
import config from '@payload-config'
import { IncomingMessage } from '../adapters/BaseAdapter'
import { RoutingService } from './RoutingService'
import { ChannelFactory } from '../adapters/ChannelFactory'

export class ChatService {
  static async handleIncomingMessage(source: 'zalo' | 'facebook' | 'sms' | 'whatsapp' | 'web_widget', message: IncomingMessage) {
    const payload = await getPayload({ config })

    // 1. Find existing session
    const sessions = await payload.find({
      collection: 'chat-sessions',
      where: {
        and: [
          { source: { equals: source } },
          { externalId: { equals: message.senderId } },
          { status: { not_equals: 'closed' } }
        ]
      },
      limit: 1
    })

    let session = sessions.docs[0]

    // 2. Create new session if not exists
    if (!session) {
      session = await payload.create({
        collection: 'chat-sessions',
        data: {
          source,
          externalId: message.senderId,
          status: 'active_ai', // Default to AI
          metadata: {
            senderName: message.senderName
          }
        }
      })
    }

    // 3. Save Message
    let finalContent = message.content;
    if (message.attachments && message.attachments.length > 0) {
      const links = message.attachments.map(a => `[${a.type.toUpperCase()}: ${a.url}]`).join('\n');
      finalContent += `\n\n${links}`;
    }

    const savedMessage = await payload.create({
      collection: 'chat-messages',
      data: {
        session: session.id,
        senderType: 'user',
        senderName: message.senderName || 'Guest',
        content: finalContent,
        readAt: null,
        isInternal: false
      }
    })

    // 4. Trigger AI or Routing
    // If session is active_ai, trigger AI response
    if (session.status === 'active_ai') {
      const { AIService } = await import('./AIService')
      
      // Check Intent
      const intent = await AIService.analyzeIntent(message.content)
      
      if (intent === 'handoff') {
        // Switch to Agent
        const { RoutingService } = await import('./RoutingService')
        const result = await RoutingService.assignAgent(session.id)
        
        if (result.assigned) {
          await ChatService.sendOutboundMessage(session.id, "Hệ thống đang kết nối bạn với nhân viên tư vấn...", 'SYSTEM')
        } else {
          await ChatService.sendOutboundMessage(session.id, "Hiện tại tất cả nhân viên đều bận. Vui lòng để lại lời nhắn, chúng tôi sẽ phản hồi sớm nhất.", 'SYSTEM')
          
          // Revert to active_ai so AI can continue to chat/record messages
          await payload.update({
            collection: 'chat-sessions',
            id: session.id,
            data: { status: 'active_ai' }
          })
        }
      } else {
        // Generate AI Response
        await AIService.generateResponse(session, message.content)
      }
    }

    return savedMessage
  }

  static async sendOutboundMessage(sessionId: string, content: string, agentId?: string) {
    const payload = await getPayload({ config })

    // 1. Get Session
    const session = await payload.findByID({
      collection: 'chat-sessions',
      id: sessionId
    })

    if (!session) throw new Error('Session not found')

    // 2. Get Adapter
    const adapter = ChannelFactory.getAdapter(session.source as any)

    // 3. Send via Adapter
    await adapter.sendMessage(session, content)

    // 4. Save to DB
    let senderName = 'Support Agent';
    if (agentId === 'AI_AGENT') {
        senderName = 'IVY Assistant';
    } else if (agentId === 'SYSTEM') {
        senderName = 'System';
    } else if (agentId) {
        try {
            const staff = await payload.findByID({
                collection: 'staff',
                id: agentId
            });
            if (staff) {
                senderName = staff.name;
            }
        } catch (e) {
            // Ignore error, fallback to Support Agent
        }
    }

    const savedMessage = await payload.create({
      collection: 'chat-messages',
      data: {
        session: sessionId,
        senderType: 'agent',
        senderName: senderName,
        content,
        readAt: new Date().toISOString(),
        isInternal: false
      }
    })

    return savedMessage
  }
}
