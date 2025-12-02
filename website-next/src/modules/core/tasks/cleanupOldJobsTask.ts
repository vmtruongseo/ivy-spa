import { TaskConfig, PayloadRequest } from 'payload'

interface CleanupInput {
  retentionDays?: number
}

export const cleanupOldJobsTask: TaskConfig = {
  slug: 'cleanupOldJobsTask',
  inputSchema: [
    {
      name: 'retentionDays',
      type: 'number',
      label: 'Retention Days (Override)',
    },
  ],
  handler: async ({ input, req }: { input: any, req: PayloadRequest }) => {
    const payload = req.payload
    const typedInput = input as CleanupInput

    try {
      payload.logger.info('Starting Cleanup Old Jobs Task...')

      // 1. Get retention settings
      let retentionDays = 30 // Default
      
      if (typedInput?.retentionDays) {
        retentionDays = Number(typedInput.retentionDays)
      } else {
        const generalSettings = await payload.findGlobal({
          slug: 'general-settings',
        }) as any
        if (generalSettings?.systemMaintenance?.jobRetentionDays) {
          retentionDays = Number(generalSettings.systemMaintenance.jobRetentionDays)
        }
      }

      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays)

      payload.logger.info(`Cleaning up jobs older than ${retentionDays} days (before ${cutoffDate.toISOString()})`)

      // 2. Delete old jobs
      const result = await payload.delete({
        collection: 'payload-jobs' as any, // Internal collection
        where: {
          createdAt: {
            less_than: cutoffDate.toISOString(),
          },
        },
      })

      return {
        output: {
          message: `Cleanup completed. Deleted ${result.docs.length} old jobs.`,
          deletedCount: result.docs.length,
          retentionDays
        }
      }
    } catch (error) {
      payload.logger.error({ err: error }, 'Cleanup Old Jobs Task Failed')
      throw error
    }
  },
} as any // Cast to any to avoid TaskType mismatch before regeneration
