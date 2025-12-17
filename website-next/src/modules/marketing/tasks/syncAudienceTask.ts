import { TaskConfig } from 'payload'
import { syncSegment } from '../actions/audience-sync'

interface SyncAudienceInput {
  segmentId: string
}

export const syncAudienceTask: TaskConfig = {
  slug: 'syncAudienceTask' as any,
  inputSchema: [
    {
      name: 'segmentId',
      type: 'text',
      required: true,
    },
  ],
  handler: async ({ input, req }) => {
    const { segmentId } = input as SyncAudienceInput
    req.payload.logger.info(`[Task] Starting Audience Sync for Segment: ${segmentId}`)

    try {
      const result = await syncSegment(segmentId)
      
      if (result.facebook?.success) {
        req.payload.logger.info(`[Task] Facebook Sync Success: ${result.facebook.added} added`)
      }
      if (result.google?.success) {
        req.payload.logger.info(`[Task] Google Sync Success: ${result.google.added} added`)
      }
      
      return {
        output: result
      }
    } catch (error) {
      req.payload.logger.error(`[Task] Audience Sync Failed: ${error}`)
      throw error
    }
  },
}
