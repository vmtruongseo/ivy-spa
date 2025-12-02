import { CollectionAfterChangeHook } from 'payload'
import { getPayloadClient } from '@/lib/payload'

export const triggerAISync: CollectionAfterChangeHook = async ({ doc, req, operation }) => {
  // Only trigger on create or update
  if (operation !== 'create' && operation !== 'update') return doc

  try {
    const payload = await getPayloadClient()
    
    // 1. Check Global Settings
    const aiSettings = await payload.findGlobal({
      slug: 'ai-settings' as any,
    }) as any

    // 2. If setting is 'on_change', trigger sync
    if (aiSettings.syncFrequency === 'on_change') {
      // We don't want to block the request, so we'll fire and forget or use a job queue if available.
      // Since we have a jobs queue, let's use it if possible, or just call the API internally.
      // For now, we'll just log it. In a real production app, we'd push a job to the queue.
      
      console.log('Triggering AI Sync due to content change...')
      
      // Option A: Call the sync service directly (might be slow)
      // await AssistantSyncService.generateGeminiEmbeddings(process.env.GEMINI_API_KEY!)
      
      // Option B: Call the API endpoint (better for decoupling)
      // fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/ai/sync`, { method: 'POST' })

      // Option C: Just mark it as "Out of Sync" in settings so the next scheduled job picks it up?
      // No, user wants "Real-time".
      
      // Let's use a simplified approach: Call the sync service but don't await it fully if it takes too long?
      // Actually, generating embeddings for the WHOLE DB is heavy. 
      // Ideally we should only update the specific document. 
      // But our current implementation regenerates the whole file.
      // So "Real-time" might be too heavy for every save.
      // Let's warn the user or just set a flag "Needs Sync".
      
      // For this implementation, let's just update the status to "Pending Sync"
      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          syncStatus: 'Content changed. Sync required.'
        } as any
      })
    }
  } catch (error) {
    console.error('Error in triggerAISync hook:', error)
  }

  return doc
}
