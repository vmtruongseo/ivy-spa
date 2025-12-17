import { NextResponse } from 'next/server';
import { AIService } from '@/modules/support/services/AIService';
import { getPayloadClient } from '@/lib/payload';

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const systemPrompt = `
    You are an expert Workflow Automation Architect.
    Your task is to convert a natural language description of a business process into a JSON structure for a React Flow based workflow engine.

    The output MUST be a valid JSON object with two arrays: "nodes" and "edges".

    AVAILABLE NODE TYPES:
    1. Trigger (type: 'input'): The starting point.
       - id: '1' (Always start with this)
       - data: { label: 'Trigger Name' }
    
    2. Action (type: 'action'):
       - data: { 
           label: 'Action Name', 
           action: 'ACTION_KEY', 
           params: { ... } 
         }
    
    AVAILABLE ACTIONS (ACTION_KEY):
    - core.log: { message: string }
    - core.send_email: { to: string, subject: string, html: string }
    - booking.update_status: { status: 'confirmed' | 'completed' | 'cancelled', bookingId: string }
    - notification.create: { userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' }
    - zalo.send_message: { zaloUserId: string, message: string }
    - ai.generate_content: { prompt: string, systemPrompt: string }
    - ai.analyze_sentiment: { text: string }
    - core.noop: {}

    RULES:
    1. Always start with a node id '1' (Trigger).
    2. Connect nodes sequentially using edges.
    3. Use descriptive labels.
    4. Infer parameters from the user's prompt. Use placeholders like {{trigger.payload.email}} if specific values aren't given.
    5. Return ONLY the JSON object. No markdown formatting.

    EXAMPLE OUTPUT:
    {
      "nodes": [
        { "id": "1", "type": "input", "position": { "x": 0, "y": 0 }, "data": { "label": "Booking Created" } },
        { "id": "2", "type": "action", "position": { "x": 0, "y": 100 }, "data": { "label": "Send Email", "action": "core.send_email", "params": { "to": "{{trigger.payload.email}}", "subject": "Booking Confirmed", "html": "Your booking is confirmed." } } }
      ],
      "edges": [
        { "id": "e1-2", "source": "1", "target": "2" }
      ]
    }
    `;

    const response = await AIService.generateContent(prompt, systemPrompt);
    
    // Clean the response
    const cleanJson = response.replace(/```json/g, '').replace(/```/g, '').trim();
    const workflowData = JSON.parse(cleanJson);

    return NextResponse.json(workflowData);
  } catch (error) {
    console.error('Workflow Generation Error:', error);
    return NextResponse.json({ error: 'Failed to generate workflow' }, { status: 500 });
  }
}
