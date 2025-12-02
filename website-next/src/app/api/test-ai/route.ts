
import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { provider, apiKey, model } = body;

    if (!apiKey) {
      return NextResponse.json({ success: false, message: 'API Key is required' }, { status: 400 });
    }

    if (provider === 'openai') {
      try {
        const openai = new OpenAI({ apiKey });
        const response = await openai.chat.completions.create({
          messages: [{ role: 'user', content: 'Hello, reply with "OK" only.' }],
          model: model || 'gpt-3.5-turbo',
          max_tokens: 5,
        });
        return NextResponse.json({ 
          success: true, 
          message: `OpenAI Connected! Response: ${response.choices[0].message.content}` 
        });
      } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
      }
    } 
    
    else if (provider === 'gemini') {
      try {
        const genAI = new GoogleGenAI({ apiKey });
        const modelName = model || 'gemini-2.5-flash';
        const result = await genAI.models.generateContent({
          model: modelName,
          contents: 'Hello, reply with "OK" only.'
        });
        return NextResponse.json({ 
          success: true, 
          message: `Gemini Connected! Response: ${result.text}` 
        });
      } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: false, message: 'Invalid provider' }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
