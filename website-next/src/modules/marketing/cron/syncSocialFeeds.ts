import { Payload } from 'payload'

/**
 * Cron job to sync our own social posts from FB/Insta/TikTok.
 * Run this every 4-6 hours.
 */
export const syncSocialFeeds = async (payload: Payload) => {
  payload.logger.info('[Social Feed] Syncing brand posts...')

  try {
    // Mock Data Sources
    const platforms = ['facebook', 'instagram', 'tiktok']
    
    // Simulate fetching new posts
    const shouldFindPosts = Math.random() > 0.5 // 50% chance

    if (!shouldFindPosts) {
      payload.logger.info('[Social Feed] No new posts found.')
      return
    }

    // Mock Post Generator
    const mockPosts = [
      {
        platform: 'instagram',
        postId: `ig_${Date.now()}`,
        content: 'New summer collection is here! ☀️ #IVYSpa #SummerVibes',
        media: [{ type: 'image', url: '/assets/images/mock-post-1.jpg' }],
        metrics: { likes: 120, comments: 15, shares: 5 },
        postedAt: new Date().toISOString(),
        permalink: 'https://instagram.com/p/mock1'
      },
      {
        platform: 'facebook',
        postId: `fb_${Date.now()}`,
        content: 'Special offer for this weekend only! Book now.',
        media: [{ type: 'image', url: '/assets/images/mock-post-2.jpg' }],
        metrics: { likes: 45, comments: 2, shares: 10 },
        postedAt: new Date().toISOString(),
        permalink: 'https://facebook.com/post/mock2'
      },
      {
        platform: 'tiktok',
        postId: `tt_${Date.now()}`,
        content: 'Watch how we do our signature facial. 💆‍♀️',
        media: [{ type: 'video', url: '/assets/videos/mock-post-3.mp4' }],
        metrics: { likes: 1200, comments: 45, shares: 300, views: 5000 },
        postedAt: new Date().toISOString(),
        permalink: 'https://tiktok.com/@ivyspa/video/mock3'
      }
    ]

    const newPost = mockPosts[Math.floor(Math.random() * mockPosts.length)]

    // Check if duplicate
    const existing = await payload.find({
      collection: 'social-feeds',
      where: {
        postId: { equals: newPost.postId }
      }
    })

    if (existing.docs.length > 0) {
      return
    }

    // Create Social Feed Item
    await payload.create({
      collection: 'social-feeds',
      data: {
        platform: newPost.platform as any,
        postId: newPost.postId,
        content: newPost.content,
        // @ts-ignore - Mocking media structure
        media: newPost.media,
        metrics: newPost.metrics,
        postedAt: newPost.postedAt,
        permalink: newPost.permalink,
        status: 'published'
      }
    })

    payload.logger.info(`[Social Feed] Imported new post from ${newPost.platform}`)

  } catch (error) {
    payload.logger.error(`[Social Feed] Error: ${error}`)
  }
}
