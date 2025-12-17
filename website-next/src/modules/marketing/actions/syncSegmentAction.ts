'use server'

import { syncSegment } from './audience-sync'

export async function syncSegmentAction(segmentId: string) {
  return await syncSegment(segmentId)
}
