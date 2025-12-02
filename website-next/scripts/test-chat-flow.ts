
import { POST as chatPost, GET as chatGet } from '../app/api/chat/route'
import { GET as supportSessionsGet, PATCH as supportSessionsPatch } from '../app/api/support/sessions/route'
import { POST as supportMessagePost, GET as supportMessageGet } from '../app/api/support/messages/route'
import { NextRequest } from 'next/server'

// Mock NextRequest
function createRequest(method: string, url: string, body?: any) {
  return new NextRequest(new URL(url, 'http://localhost:3000'), {
    method,
    body: body ? JSON.stringify(body) : undefined
  })
}

async function runTest() {
  console.log('--- STARTING COMPREHENSIVE CHAT FLOW TEST ---')

  // ==========================================
  // SCENARIO 1: AI ONLY (Default)
  // ==========================================
  console.log('\n=== SCENARIO 1: AI ONLY ===')
  
  // 1.1 Customer sends message
  console.log('1. Customer sends "Hello AI"')
  const req1 = createRequest('POST', '/api/chat', { message: 'Hello AI', locale: 'en' })
  const res1 = await chatPost(req1)
  const data1 = await res1.json()
  console.log('AI Reply:', data1.reply)
  
  if (!data1.reply) throw new Error('AI did not reply')
  const sessionId1 = data1.sessionId

  // 1.2 Customer sends follow-up
  console.log('2. Customer sends "What services do you have?"')
  const req2 = createRequest('POST', '/api/chat', { message: 'What services do you have?', sessionId: sessionId1 })
  const res2 = await chatPost(req2)
  const data2 = await res2.json()
  console.log('AI Reply:', data2.reply)
  if (!data2.reply) throw new Error('AI did not reply to follow-up')


  // ==========================================
  // SCENARIO 2: MANUAL ONLY (No AI)
  // ==========================================
  console.log('\n=== SCENARIO 2: MANUAL ONLY (No AI) ===')
  // To simulate this, we create a session and immediately set it to 'waiting_agent'
  // In a real app, this might be a "Talk to Human" button or a system setting.
  
  // 2.1 Create a new session via chat (starts as AI)
  const req3 = createRequest('POST', '/api/chat', { message: 'I want to talk to human', locale: 'en' })
  const res3 = await chatPost(req3)
  const data3 = await res3.json()
  const sessionId2 = data3.sessionId
  console.log('Session created:', sessionId2)

  // 2.2 Force status to 'waiting_agent' (Simulating "Request Support" button)
  console.log('User requests human support (Status -> waiting_agent)')
  const reqUpdate = createRequest('PATCH', '/api/support/sessions', { id: sessionId2, status: 'waiting_agent' })
  await supportSessionsPatch(reqUpdate)

  // 2.3 Customer sends message
  console.log('Customer sends "Are you there?"')
  const req4 = createRequest('POST', '/api/chat', { message: 'Are you there?', sessionId: sessionId2 })
  const res4 = await chatPost(req4)
  const data4 = await res4.json()
  
  // Expectation: No AI reply, just confirmation
  console.log('Response:', data4)
  if (data4.reply) throw new Error('AI replied but should be disabled!')
  if (data4.message !== 'Message sent to agent') throw new Error('Expected "Message sent to agent"')

  // 2.4 Agent replies
  console.log('Agent replies "I am here"')
  const req5 = createRequest('POST', '/api/support/messages', { sessionId: sessionId2, content: 'I am here' })
  await supportMessagePost(req5)

  // 2.5 Verify history
  const req6 = createRequest('GET', `/api/chat?sessionId=${sessionId2}`)
  const res6 = await chatGet(req6)
  const history2 = await res6.json()
  const lastMsg2 = history2.docs[history2.docs.length - 1]
  console.log('Last Message in History:', lastMsg2.content)
  if (lastMsg2.content !== 'I am here') throw new Error('Agent message not found')


  // ==========================================
  // SCENARIO 3: HYBRID (AI -> Handoff)
  // ==========================================
  console.log('\n=== SCENARIO 3: HYBRID (AI -> Handoff) ===')
  
  // 3.1 Start with AI
  console.log('1. Customer starts with AI: "Hi"')
  const req7 = createRequest('POST', '/api/chat', { message: 'Hi', locale: 'en' })
  const res7 = await chatPost(req7)
  const data7 = await res7.json()
  const sessionId3 = data7.sessionId
  console.log('AI Reply:', data7.reply)

  // 3.2 Agent takes over
  console.log('2. Agent takes over (Status -> active_agent)')
  const req8 = createRequest('PATCH', '/api/support/sessions', { id: sessionId3, status: 'active_agent' })
  await supportSessionsPatch(req8)

  // 3.3 Customer continues
  console.log('3. Customer sends "Can you help?"')
  const req9 = createRequest('POST', '/api/chat', { message: 'Can you help?', sessionId: sessionId3 })
  const res9 = await chatPost(req9)
  const data9 = await res9.json()
  console.log('Response:', data9)
  
  if (data9.reply) throw new Error('AI replied after handoff!')

  console.log('\n--- ALL SCENARIOS PASSED ---')
}

runTest().catch(console.error)
