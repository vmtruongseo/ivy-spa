import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

/**
 * GET /api/ai/settings
 * Fetch current AI settings from ai-settings global
 */
export async function GET(request: NextRequest) {
  try {
    const payload = await getPayloadClient()

    // Fetch ai-settings global
    const settings = await payload.findGlobal({
      slug: 'ai-settings' as any,
    })

    if (!settings) {
      // Return default settings if not found
      return NextResponse.json({
        primaryProvider: 'openai',
        fallbackProvider: 'gemini',
        enableFallback: true,
        openaiModel: 'gpt-4o',
        geminiModel: 'gemini-2.5-flash',
        ragEnabled: true,
        ragTopK: 5,
        ragMinSimilarity: 0.5,
        ragContextWindow: 3,
        autoSync: false,
        syncInterval: 60,
        syncOnContentChange: true,
        syncDebounceDelay: 300,
      })
    }

    return NextResponse.json(settings)
  } catch (error: any) {
    console.error('Error fetching AI settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch AI settings', message: error.message },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/ai/settings
 * Update AI settings
 */
export async function PUT(request: NextRequest) {
  try {
    const payload = await getPayloadClient()
    const body = await request.json()

    // Update ai-settings global
    const updatedSettings = await payload.updateGlobal({
      slug: 'ai-settings' as any,
      data: body,
    })

    return NextResponse.json({
      success: true,
      settings: updatedSettings,
    })
  } catch (error: any) {
    console.error('Error updating AI settings:', error)
    return NextResponse.json(
      { error: 'Failed to update AI settings', message: error.message },
      { status: 500 }
    )
  }
}
