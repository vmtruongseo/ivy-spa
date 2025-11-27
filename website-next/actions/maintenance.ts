'use server'

import { getPayloadClient } from '@/lib/payload'
import { archiveNotificationsTask } from '@/modules/core/tasks/archiveNotificationsTask'
import { cleanupOrphanedMediaTask } from '@/modules/core/tasks/cleanupOrphanedMediaTask'

export async function runArchiveNotifications() {
  const payload = await getPayloadClient()
  try {
    const handler = archiveNotificationsTask.handler as Function
    const result = await handler({ payload })
    return { success: true, result }
  } catch (error: any) {
    console.error('Archive Notifications Error:', error)
    return { success: false, error: error.message }
  }
}

export async function runCleanupMedia() {
  const payload = await getPayloadClient()
  try {
    const handler = cleanupOrphanedMediaTask.handler as Function
    const result = await handler({ payload })
    return { success: true, result }
  } catch (error: any) {
    console.error('Cleanup Media Error:', error)
    return { success: false, error: error.message }
  }
}
