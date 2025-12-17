import { Payload } from 'payload'

/**
 * Cron job to publish scheduled social posts.
 * Run this every 5-10 minutes.
 */
export const publishSocialPosts = async (payload: Payload) => {
  payload.logger.info('[Social Planner] Checking for scheduled posts...')

  try {
    const now = new Date().toISOString()

    // Find posts that are 'scheduled' and due
    const postsToPublish = await payload.find({
      collection: 'social-feeds' as any,
      where: {
        and: [
          { status: { equals: 'scheduled' } },
          { scheduledAt: { less_than_equal: now } }
        ]
      },
      limit: 10
    })

    if (postsToPublish.docs.length === 0) {
      return
    }

    payload.logger.info(`[Social Planner] Found ${postsToPublish.docs.length} posts to publish.`)

    for (const post of postsToPublish.docs) {
      try {
        payload.logger.info(`[Social Planner] Publishing post ${post.id} to ${post.platform}...`)

        // 1. Get Credentials
        const settings = await payload.findGlobal({
          slug: 'integration-settings' as any,
        }) as any

        let externalId = ''

        // 2. Publish to Platform (Mock Implementation)
        if (post.platform === 'facebook') {
           if (!settings.facebook?.enabled) throw new Error('Facebook integration disabled')
           // Call Graph API: POST /me/feed
           // externalId = await postToFacebook(post, settings.facebook.accessToken)
           externalId = `fb_post_${Date.now()}`
        } else if (post.platform === 'instagram') {
           // Call Graph API
           externalId = `ig_media_${Date.now()}`
        } else {
           throw new Error(`Publishing to ${post.platform} not supported yet`)
        }

        // 3. Update Post Status
        await payload.update({
          collection: 'social-feeds' as any,
          id: post.id,
          data: {
            status: 'published',
            postId: externalId,
            postedAt: now,
          } as any
        })

        payload.logger.info(`[Social Planner] Successfully published post ${post.id}`)

      } catch (error) {
        payload.logger.error(`[Social Planner] Failed to publish post ${post.id}: ${error}`)
        
        await payload.update({
          collection: 'social-feeds' as any,
          id: post.id,
          data: {
            status: 'failed',
            // error: error.message // Add error field to schema if needed
          } as any
        })
      }
    }

  } catch (error) {
    payload.logger.error(`[Social Planner] Error: ${error}`)
  }
}
