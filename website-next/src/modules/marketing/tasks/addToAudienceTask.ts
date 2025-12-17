import { TaskConfig } from 'payload'
import { syncToFacebookAudience, syncToGoogleAudience } from '../actions/audience-sync'

interface AddToAudienceInput {
  userId: string // Customer ID
  audienceId?: string // Facebook Audience ID
  audienceListId?: string // Google List ID
}

export const addToAudienceTask: TaskConfig = {
  slug: 'addToAudienceTask' as any,
  inputSchema: [
    {
      name: 'userId',
      type: 'text',
      required: true,
    },
    {
      name: 'audienceId',
      type: 'text',
    },
    {
      name: 'audienceListId',
      type: 'text',
    },
  ],
  handler: async ({ input, req }) => {
    const { userId, audienceId, audienceListId } = input as AddToAudienceInput
    req.payload.logger.info(`[Task] Adding User ${userId} to Audiences...`)

    try {
      // 1. Fetch Customer
      const customer = await req.payload.findByID({
        collection: 'customers',
        id: userId,
      })

      if (!customer) {
        throw new Error(`Customer not found: ${userId}`)
      }

      const results: any = {}

      // 2. Sync to Facebook
      if (audienceId) {
        results.facebook = await syncToFacebookAudience(audienceId, [customer])
      }

      // 3. Sync to Google
      if (audienceListId) {
        results.google = await syncToGoogleAudience(audienceListId, [customer])
      }

      return {
        output: results
      }
    } catch (error) {
      req.payload.logger.error(`[Task] Add to Audience Failed: ${error}`)
      throw error
    }
  },
}
