import { TaskConfig, PayloadRequest } from 'payload'
import { AssistantSyncService } from '@/modules/support/services/AssistantSyncService'

export const syncAIKnowledgeTask: TaskConfig = {
  slug: 'syncAIKnowledgeTask',
  inputSchema: [
    {
      name: 'force',
      type: 'checkbox',
      label: 'Force Full Sync',
      defaultValue: false,
    },
  ],
  handler: async ({ input, req }: { input: any, req: PayloadRequest }) => {
    const payload = req.payload
    try {
      payload.logger.info('Starting AI Knowledge Sync Task...')
      
      const result = await AssistantSyncService.sync()
      
      return {
        output: {
          message: 'AI Knowledge Sync completed successfully',
          stats: result
        }
      }
    } catch (error) {
      payload.logger.error({ err: error }, 'AI Knowledge Sync Task Failed')
      throw error
    }
  },
} as any
