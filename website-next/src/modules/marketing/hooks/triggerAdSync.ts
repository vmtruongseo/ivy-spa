import { CollectionAfterChangeHook } from 'payload'
import { syncSegment } from '../actions/audience-sync'

export const triggerAdSync: CollectionAfterChangeHook = async ({
  doc, // full document data
  req, // full express request
  previousDoc, // document data before updating the collection
  operation, // name of the operation ie. 'create', 'update'
}) => {
  
  // Only trigger on creation of new Clinical services
  if (operation === 'create' && doc.classification === 'clinical') {
    req.payload.logger.info(`[Ad Sync Hook] New Clinical Service created: ${doc.name}. Triggering Audience Sync.`)

    try {
      // Find "Medical Interest" Segment
      // Assuming we have a segment with slug 'medical-interest' or similar
      // Since slug isn't standard in Segment, we search by name or ID if known.
      // For now, we'll search by name "Medical Interest"
      const segments = await req.payload.find({
        collection: 'segments',
        where: {
          name: { equals: 'Medical Interest' }
        },
        limit: 1
      })

      if (segments.docs.length > 0) {
        const segmentId = segments.docs[0].id
        req.payload.logger.info(`[Ad Sync Hook] Found segment: ${segmentId}. Syncing...`)
        
        // Run sync (fire and forget, or await if critical)
        // We don't want to block the UI response, so we might just log or queue a job.
        // Since syncSegment is async, we can just call it without await if we want non-blocking,
        // but Payload hooks are awaited.
        // Better to queue a job if possible, but for now we'll just call it.
        
        await syncSegment(segmentId)
      } else {
        req.payload.logger.warn('[Ad Sync Hook] "Medical Interest" segment not found. Skipping sync.')
      }

    } catch (error) {
      req.payload.logger.error(`[Ad Sync Hook] Error: ${error}`)
    }
  }

  return doc
}
