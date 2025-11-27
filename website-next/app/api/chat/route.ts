import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // TODO: Implement RAG (Retrieval-Augmented Generation) here
    // 1. Generate embedding for the user's message
    // 2. Search 'knowledge-base' collection for similar embeddings
    // 3. Construct prompt with context + user message
    // 4. Call LLM (OpenAI/Gemini)

    // Mock response for now until LLM integration is finalized
    const payload = await getPayloadClient();
    
    // Simple keyword search as a placeholder for vector search
    const knowledge = await payload.find({
        collection: 'knowledge-base',
        where: {
            or: [
                { question: { contains: message } },
                { answer: { contains: message } }
            ]
        },
        limit: 1
    });

    let reply = "I'm not sure about that. Please contact our support team.";
    
    if (knowledge.docs.length > 0) {
        reply = knowledge.docs[0].answer;
    } else {
        // Fallback generic responses
        if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
            reply = "Hello! Welcome to IVY Beauty & Spa. How can I assist you with our services today?";
        } else if (message.toLowerCase().includes('book') || message.toLowerCase().includes('appointment')) {
            reply = "You can book an appointment by clicking the 'Book Now' button or visiting our Booking page.";
        } else if (message.toLowerCase().includes('price') || message.toLowerCase().includes('cost')) {
            reply = "Our prices vary by service. You can view our full menu on the Services page.";
        }
    }

    return NextResponse.json({ reply });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
