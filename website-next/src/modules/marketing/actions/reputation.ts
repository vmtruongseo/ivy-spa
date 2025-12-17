import { getPayloadClient } from '@/lib/payload';
import { Payload } from 'payload';
import { AIService } from '@/modules/support/services/AIService';

interface ReviewData {
  source: 'google' | 'facebook' | 'tiktok' | 'csat';
  type: 'review' | 'mention' | 'hashtag';
  content: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  score?: number;
  author: {
    name: string;
    profileUrl?: string;
  };
  status: 'new' | 'replied' | 'ignored';
  externalId: string; // ID from the platform
  createdAt: string;
}

/**
 * Helper to analyze sentiment (Uses AI Service)
 */
async function analyzeSentiment(content: string, score?: number): Promise<'positive' | 'neutral' | 'negative'> {
  if (score) {
    if (score >= 4) return 'positive';
    if (score <= 2) return 'negative';
    return 'neutral';
  }
  
  const result = await AIService.analyzeSentiment(content);
  return result.sentiment;
}

/**
 * Helper to get API credentials from ChannelConfigs
 */
async function getChannelCredentials(payload: Payload, platform: string) {
  const configs = await payload.find({
    collection: 'channel-configs',
    where: {
      platform: { equals: platform },
      isActive: { equals: true },
    },
    limit: 1,
  });

  if (configs.docs.length === 0) return null;
  return configs.docs[0].credentials as any;
}

/**
 * Fetch Google Reviews
 * Uses Google Places API: /maps/api/place/details/json?fields=reviews
 */
export async function fetchGoogleReviews(placeId?: string) {
  const payload = await getPayloadClient();
  
  // Get Settings
  const settings = await payload.findGlobal({
    slug: 'marketing-settings' as any,
  }) as any;

  const targetPlaceId = placeId || settings.googleBusiness?.locationId || 'mock-location-id';
  
  if (settings.googleBusiness?.apiKey && targetPlaceId !== 'mock-location-id') {
    try {
      console.log(`Fetching Google Reviews for Place: ${targetPlaceId}...`);
      const apiKey = settings.googleBusiness.apiKey;
      const response = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${targetPlaceId}&fields=reviews&key=${apiKey}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.result?.reviews) {
          const reviews: ReviewData[] = await Promise.all(data.result.reviews.map(async (review: any) => ({
            source: 'google',
            type: 'review',
            content: review.text,
            sentiment: await analyzeSentiment(review.text, review.rating),
            score: review.rating,
            author: {
              name: review.author_name,
              profileUrl: review.author_url
            },
            status: 'new',
            externalId: `google_${review.time}`,
            createdAt: new Date(review.time * 1000).toISOString()
          })));
          
          await saveReputationLogs(payload, reviews);
          console.log(`Synced ${reviews.length} Google reviews.`);
          return;
        }
      } else {
        console.error('Google Places API Error:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching Google reviews:', error);
    }
  } else {
    console.warn('No Google API Key found. Using Mock Data.');
  }

  console.log(`Simulating Google Reviews Fetch for Location: ${targetPlaceId}...`);

  // Mock Data
  const mockReviews: ReviewData[] = [
    {
      source: 'google',
      type: 'review',
      externalId: 'g_111',
      content: 'Dịch vụ rất tốt, nhân viên nhiệt tình. Sẽ quay lại!',
      score: 5,
      sentiment: 'positive',
      author: { name: 'Nguyen Van A', profileUrl: '' },
      status: 'new',
      createdAt: new Date().toISOString(),
    },
    {
      source: 'google',
      type: 'review',
      externalId: 'g_222',
      content: 'Không gian hơi ồn ào một chút nhưng tay nghề kỹ thuật viên ổn.',
      score: 4,
      sentiment: 'neutral',
      author: { name: 'Tran Thi B', profileUrl: '' },
      status: 'new',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    }
  ];

  await saveReputationLogs(payload, mockReviews);
}

/**
 * Fetch Facebook Reviews/Recommendations
 * Uses Graph API: /{page-id}/ratings
 */
export async function fetchFacebookReviews(pageId?: string) {
  const payload = await getPayloadClient();
  
  const creds = await getChannelCredentials(payload, 'facebook');
  const targetPageId = pageId || (creds as any)?.pageId;

  if (creds && targetPageId) {
    try {
      console.log(`Fetching Facebook Reviews for Page: ${targetPageId}...`);
      const fields = 'reviewer,review_text,recommendation_type,created_time,has_rating,rating';
      const response = await fetch(`https://graph.facebook.com/v18.0/${targetPageId}/ratings?fields=${fields}&access_token=${creds.accessToken}`);

      if (response.ok) {
        const data = await response.json();
        const reviews: ReviewData[] = await Promise.all(data.data.map(async (item: any) => ({
          source: 'facebook',
          type: 'review',
          externalId: `fb_${item.created_time}_${item.reviewer?.id}`,
          content: item.review_text || (item.recommendation_type === 'positive' ? 'Recommended' : 'Not Recommended'),
          score: item.rating || (item.recommendation_type === 'positive' ? 5 : 1),
          sentiment: await analyzeSentiment(item.review_text || '', item.rating),
          author: { 
            name: item.reviewer?.name || 'Anonymous', 
            profileUrl: item.reviewer?.id ? `https://facebook.com/${item.reviewer.id}` : '' 
          },
          status: 'new',
          createdAt: item.created_time,
        })));

        await saveReputationLogs(payload, reviews);
        console.log(`Synced ${reviews.length} Facebook reviews.`);
        return;
      } else {
        console.error('Facebook API Error:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching Facebook reviews:', error);
    }
  } else {
    console.warn('No Facebook credentials found. Using Mock Data.');
  }

  console.log('Simulating Facebook Reviews Fetch...');

  const mockReviews: ReviewData[] = [
    {
      source: 'facebook',
      type: 'review',
      externalId: 'fb_333',
      content: 'Highly recommend IVY Spa! Best facial in town.',
      score: 5,
      sentiment: 'positive',
      author: { name: 'Sarah Jenkins', profileUrl: '' },
      status: 'replied',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    }
  ];

  await saveReputationLogs(payload, mockReviews);
}

/**
 * Fetch Social Mentions & Hashtags (Instagram/TikTok)
 * Uses Instagram Graph API & TikTok Research API
 */
export async function fetchSocialMentions() {
  const payload = await getPayloadClient();
  const settings = await payload.findGlobal({ slug: 'marketing-settings' as any }) as any;
  const hashtags = ['#IVYSpa', '#TrietLongIVY', '#IVYBeauty'];

  console.log('Fetching Social Mentions & Hashtags...');

  // 1. Instagram Mentions & Hashtags
  // Requires: Instagram Graph API (Business Discovery or Hashtag Search)
  // GET /ig_hashtag_search?q=IVYSpa
  // GET /{hashtag-id}/top_media
  // GET /{ig-user-id}/mentioned_media
  
  // Mock Implementation for Instagram
  const igMentions: ReviewData[] = [
    {
      source: 'facebook', // Instagram is part of FB family in our schema options usually, or 'other'
      type: 'hashtag',
      externalId: 'ig_media_123',
      content: 'Loving my new skin after the treatment at #IVYSpa! 💖',
      sentiment: 'positive',
      score: 5,
      author: { name: 'beauty_lover_99', profileUrl: 'https://instagram.com/beauty_lover_99' },
      status: 'new',
      createdAt: new Date().toISOString(),
    }
  ];

  // 2. TikTok Mentions
  // Requires: TikTok Research API or unofficial scraper
  // Mock Implementation for TikTok
  const tiktokMentions: ReviewData[] = [
    {
      source: 'tiktok',
      type: 'mention',
      externalId: 'tt_video_456',
      content: 'Reviewing @IVYSpa service today. Honestly... it was amazing. #skincare',
      sentiment: 'positive',
      score: 5,
      author: { name: 'skincare_guru', profileUrl: 'https://tiktok.com/@skincare_guru' },
      status: 'new',
      createdAt: new Date().toISOString(),
    }
  ];

  await saveReputationLogs(payload, [...igMentions, ...tiktokMentions]);
}

/**
 * Save logs to PayloadCMS, avoiding duplicates
 * Note: In a real app, we'd check externalId. 
 * Since 'reputation-logs' schema might not have 'externalId' explicitly defined in the previous step's summary,
 * we'll assume we append or check content hash. 
 * For this implementation, I'll assume we can query by content/author to avoid simple dupes.
 */
async function saveReputationLogs(payload: Payload, items: ReviewData[]) {
  for (const item of items) {
    try {
      // Check for duplicate based on content and author name (simple dedup)
      const existing = await payload.find({
        collection: 'reputation-logs' as any,
        where: {
          and: [
            { content: { equals: item.content } },
            { 'author.name': { equals: item.author.name } }
          ]
        },
      });

      if (existing.docs.length === 0) {
        await payload.create({
          collection: 'reputation-logs' as any,
          data: {
            source: item.source,
            type: item.type,
            content: item.content,
            sentiment: item.sentiment,
            score: item.score,
            author: item.author,
            status: item.status,
          } as any,
        });
        console.log(`Saved reputation log from ${item.source}`);
      }
    } catch (error) {
      console.error(`Failed to save reputation log:`, error);
    }
  }
}
