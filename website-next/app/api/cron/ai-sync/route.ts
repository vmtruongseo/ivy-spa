import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { AssistantSyncService } from '@/src/modules/support/services/AssistantSyncService'

export const GET = async (req: NextRequest) => {
  // Verify cron secret to prevent unauthorized access
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const payload = await getPayloadClient()
  
  try {
    const aiSettings = await payload.findGlobal({
      slug: 'ai-settings' as any,
    }) as any

    const frequency = aiSettings.syncFrequency
    const lastSynced = aiSettings.lastSyncedAt ? new Date(aiSettings.lastSyncedAt) : null
    const now = new Date()

    let shouldSync = false

    if (frequency === 'daily') {
      // Check if synced today
      if (!lastSynced || lastSynced.getDate() !== now.getDate()) {
        shouldSync = true
      }
    } else if (frequency === 'weekly') {
      // Check if synced this week (e.g., since last Sunday)
      // Simple check: if last synced > 7 days ago
      if (!lastSynced || (now.getTime() - lastSynced.getTime() > 7 * 24 * 60 * 60 * 1000)) {
        shouldSync = true
      }
    }

    if (shouldSync) {
      console.log(`[Cron] Triggering AI Sync (${frequency})...`)
      
      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: true,
          syncStatus: `Scheduled sync (${frequency}) started...`
        } as any
      })

      const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY
      if (!apiKey) throw new Error('Missing API Key')

      await AssistantSyncService.generateGeminiEmbeddings(apiKey)

      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: false,
          lastSyncedAt: new Date().toISOString(),
          syncStatus: 'Scheduled sync success'
        } as any
      })

      return NextResponse.json({ success: true, message: 'Sync completed' })
    } else {
      return NextResponse.json({ success: true, message: 'Sync not needed' })
    }

  } catch (error: any) {
    console.error('[Cron] Sync Error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
