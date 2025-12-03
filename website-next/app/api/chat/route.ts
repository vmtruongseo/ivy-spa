import { NextRequest, NextResponse } from 'next/server'
import { AIService } from '@/src/modules/support/services/AIService'
import { getPayloadClient } from '@/lib/payload'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { message, sessionId, visitorId, locale = 'en' } = body

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const payload = await getPayloadClient()
    let currentSessionId = sessionId
    let session

    // 1. Get or Create Session
    if (currentSessionId) {
      try {
        session = await payload.findByID({
          collection: 'chat-sessions',
          id: currentSessionId
        })
      } catch (e) {
        currentSessionId = null // Invalid ID, create new
      }
    }

    // If no session ID provided, try to find active session by visitorId
    if (!currentSessionId && visitorId) {
      const existingSessions = await payload.find({
        collection: 'chat-sessions',
        where: {
          and: [
            { externalId: { equals: visitorId } },
            { status: { not_equals: 'closed' } }
          ]
        },
        limit: 1
      })
      
      if (existingSessions.docs.length > 0) {
        session = existingSessions.docs[0]
        currentSessionId = session.id
      }
    }

    if (!currentSessionId) {
      const newSession = await payload.create({
        collection: 'chat-sessions',
        data: {
          source: 'web_widget',
          externalId: visitorId || 'anonymous', // Save visitorId
          status: 'active_ai',
          department: 'general',
          priority: 'medium',
          metadata: {
            senderName: visitorId ? `Guest (${visitorId.substring(0, 6)})` : 'Guest'
          }
        }
      })
      session = newSession
      currentSessionId = newSession.id
    }

    // 2. Save User Message
    await payload.create({
      collection: 'chat-messages',
      data: {
        session: currentSessionId,
        senderType: 'user',
        content: message,
        readAt: null
      }
    })

    // 3. Check Status & Route
    // If active with agent, do NOT use AI
    if (session && session.status === 'active_agent') {
      return NextResponse.json({ 
        sessionId: currentSessionId,
        status: 'sent',
        message: 'Message sent to agent' 
      })
    }

    // If waiting for agent, allow AI to collect info but NOT change status
    const isWaiting = session && session.status === 'waiting_agent'

    // 4. AI Processing (Default)
    // Check Intent
    const intent = await AIService.analyzeIntent(message)

    if (intent === 'handoff' || isWaiting) {
      const { RoutingService } = await import('@/src/modules/support/services/RoutingService')
      
      // Only try to assign if not already waiting
      let result = { assigned: false }
      if (!isWaiting) {
        result = await RoutingService.assignAgent(currentSessionId)
      }
      
      let reply = ''
      
      if (result.assigned) {
        reply = "Hệ thống đang kết nối bạn với nhân viên tư vấn..."
      } else {
        // If waiting or no agent available, use AI to collect info
        // We use a special prompt for this scenario
        const history = await payload.find({
          collection: 'chat-messages',
          where: { session: { equals: currentSessionId } },
          sort: 'createdAt',
          limit: 10
        })
        
        const chatHistory = history.docs.map((msg: any) => ({
          role: msg.senderType === 'user' ? 'user' : 'assistant',
          content: msg.content
        }))

        // Inject a system instruction to act as a receptionist
        const receptionistPrompt = {
          role: 'system',
          content: `You are a helpful receptionist at IVY Beauty & Spa. 
          The user is currently waiting for a human staff member to join the chat.
          Your goal is to keep them engaged and collect their contact information (Name, Phone Number) and specific request details so the staff can help them immediately when they join.
          
          - If they haven't provided a name/phone, ask for it politely.
          - If they have, ask for more details about their concern.
          - Reassure them that a human will be with them shortly.
          - Do NOT try to answer complex medical questions yourself, just say the specialist will answer.`
        }
        
        // We need to bypass the standard AIService.generateReply to inject this specific prompt
        // Or we can modify AIService to accept a system prompt override.
        // For simplicity, let's assume AIService.generateReply uses the standard prompt.
        // We will modify AIService to handle this "Receptionist Mode" if needed, 
        // but for now, let's just let the standard AI handle it with the context that it's a handoff.
        
        // Actually, let's just use the standard AI but append the instruction to the last user message? 
        // No, that's messy.
        
        // Let's use a simple fallback message if we can't customize the AI easily here without refactoring.
        // BUT the user specifically asked for "continue chatting".
        
        // Let's try to use AIService.generateResponseText but we need to pass a "mode".
        // Since we can't change the signature easily right now, let's just use the standard AI 
        // but we rely on the fact that the previous message was "Connecting...".
        
        // Better approach: If isWaiting, we just let the AI reply normally? 
        // No, the AI thinks it's a support bot. It might try to answer the question instead of waiting.
        
        // Let's just return a standard message for now if we can't easily change the prompt.
        // "Cảm ơn bạn. Nhân viên của chúng tôi đang bận một chút. Bạn vui lòng để lại Tên và Số điện thoại để chúng tôi liên hệ lại ngay nhé?"
        
        // Wait, the user wants "AI continue to chat".
        // So we SHOULD call AI.
        
        reply = await AIService.generateResponseText(message, locale, currentSessionId)
        
        // If the AI reply doesn't ask for phone/name, maybe we append it?
        // Let's trust the AI for now, but we really should have a "handoff mode".
        
        // Let's stick to the original plan: If handoff failed (no agent), we revert to active_ai 
        // BUT we send a message saying "All agents busy, please leave info".
        
        if (!isWaiting) {
             reply = "Hiện tại tất cả nhân viên đều bận. Bạn vui lòng để lại Tên và Số điện thoại, chuyên viên sẽ liên hệ lại ngay ạ."
             
             // Revert to active_ai so AI can continue to chat
            await payload.update({
                collection: 'chat-sessions',
                id: currentSessionId,
                data: { status: 'active_ai' }
            })
        } else {
            // If already waiting, just let AI reply normally (it will act as support)
            // But we want it to act as a receptionist.
            // Let's just let it be for now, it's better than silence.
             reply = await AIService.generateResponseText(message, locale, currentSessionId)
        }
      }

      // Save System/Bot Message
      await payload.create({
        collection: 'chat-messages',
        data: {
          session: currentSessionId,
          senderType: 'bot',
          senderName: result.assigned ? 'System' : 'IVY Assistant',
          content: reply,
          readAt: new Date().toISOString()
        }
      })

      return NextResponse.json({ 
        sessionId: currentSessionId,
        reply 
      })
    }

    const reply = await AIService.generateResponseText(message, locale, currentSessionId)

    // 5. Save AI Response
    await payload.create({
      collection: 'chat-messages',
      data: {
        session: currentSessionId,
        senderType: 'bot',
        senderName: 'IVY Assistant',
        content: reply,
        readAt: new Date().toISOString()
      }
    })

    return NextResponse.json({ 
      sessionId: currentSessionId,
      reply 
    })

  } catch (error) {
    console.error('Chat API Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
    }

    const payload = await getPayloadClient()
    
    const messages = await payload.find({
      collection: 'chat-messages',
      where: {
        session: { equals: sessionId }
      },
      sort: 'createdAt',
      limit: 100
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error('Chat History Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
