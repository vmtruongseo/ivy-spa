import { NextRequest, NextResponse } from 'next/server'
import { AIService } from '@/src/modules/support/services/AIService'

export const POST = async (req: NextRequest) => {
  try {
    const { history } = await req.json()
    
    if (!history || !Array.isArray(history)) {
      return NextResponse.json({ error: 'Invalid history' }, { status: 400 })
    }

    // Use AIService to generate a reply based on the history
    // We use 'vi' locale by default for admin suggestions
    const reply = await AIService.generateReply(history, 'vi')

    return NextResponse.json({ reply })
  } catch (error: any) {
    console.error('AI Suggest Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
