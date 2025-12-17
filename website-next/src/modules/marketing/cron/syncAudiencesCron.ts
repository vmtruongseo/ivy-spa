import { Payload } from 'payload'

export const syncAudiencesCron = async (payload: Payload) => {
  payload.logger.info('[Cron] Checking for Segments to sync...')

  try {
    // Find all segments that have sync enabled (either FB or Google)
    // And are Dynamic (or we can sync Manual ones too if we want to keep them fresh)
    // For now, let's sync ALL segments that have sync enabled.
    const segments = await payload.find({
      collection: 'segments' as any,
      where: {
        or: [
          { 'facebook.enabled': { equals: true } },
          { 'google.enabled': { equals: true } },
        ],
      },
      limit: 100,
    })

    payload.logger.info(`[Cron] Found ${segments.docs.length} segments to sync.`)

    for (const segment of segments.docs) {
      payload.logger.info(`[Cron] Queuing sync for segment: ${segment.name} (${segment.id})`)
      
      await payload.jobs.queue({
        task: 'syncAudienceTask' as any,
        input: {
          segmentId: segment.id,
        },
      })
    }

  } catch (error) {
    payload.logger.error(`[Cron] Failed to queue audience syncs: ${error}`)
  }
}
