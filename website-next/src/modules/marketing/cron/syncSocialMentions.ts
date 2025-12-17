import { Payload } from 'payload'

/**
 * Cron job to sync social mentions and hashtags.
 * Run this every 2-4 hours.
 */
export const syncSocialMentions = async (payload: Payload) => {
  payload.logger.info('[Social Listening] Syncing mentions and hashtags...')

  try {
    // Mock Data Sources
    const platforms = ['facebook', 'tiktok', 'instagram']
    const hashtags = ['#IVYSpa', '#TrietLongIVY', '#IVYBeauty']

    // Simulate fetching new mentions (Random chance)
    const shouldFindMentions = Math.random() > 0.7 // 30% chance to find something

    if (!shouldFindMentions) {
      payload.logger.info('[Social Listening] No new mentions found.')
      return
    }

    // Mock Content Generator
    const mockMentions = [
      {
        source: 'facebook',
        type: 'mention',
        content: 'Just had an amazing facial at @IVYSpa! Highly recommend.',
        author: 'Sarah Nguyen',
        sentiment: 'positive',
        score: 5
      },
      {
        source: 'tiktok',
        type: 'hashtag',
        content: 'Checking out the new #IVYSpa location. Love the vibe! #TrietLongIVY',
        author: 'Mike Tran',
        sentiment: 'positive',
        score: 4
      },
      {
        source: 'facebook',
        type: 'review',
        content: 'Service was okay but wait time was long.',
        author: 'Anonymous',
        sentiment: 'neutral',
        score: 3
      }
    ]

    const newMention = mockMentions[Math.floor(Math.random() * mockMentions.length)]

    // Check if duplicate (Mock check - in real app use external ID)
    const existing = await payload.find({
      collection: 'reputation-logs',
      where: {
        content: { equals: newMention.content },
        'author.name': { equals: newMention.author }
      }
    })

    if (existing.docs.length > 0) {
      return
    }

    // Create Reputation Log
    await payload.create({
      collection: 'reputation-logs',
      data: {
        source: newMention.source as any,
        type: newMention.type as any,
        content: newMention.content,
        sentiment: newMention.sentiment as any,
        score: newMention.score,
        author: {
          name: newMention.author,
          profileUrl: `https://${newMention.source}.com/user/${newMention.author.replace(' ', '')}`
        },
        status: 'new'
      }
    })

    payload.logger.info(`[Social Listening] Imported new ${newMention.type} from ${newMention.source}`)

  } catch (error) {
    payload.logger.error(`[Social Listening] Error: ${error}`)
  }
}
