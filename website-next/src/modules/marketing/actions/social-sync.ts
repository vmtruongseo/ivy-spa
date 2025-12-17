import { getPayloadClient } from '@/lib/payload';
import { Payload } from 'payload';

interface SocialPost {
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube';
  postId: string;
  content: string;
  media: {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
  }[];
  metrics: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
  };
  postedAt: string;
  permalink: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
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
 * Sync Facebook Page Feed
 * Uses Graph API: /me/feed?fields=id,message,attachments,created_time,permalink_url,shares,comments.summary(true),likes.summary(true)
 */
export async function syncFacebookFeed(pageId?: string) {
  const payload = await getPayloadClient();
  
  // 1. Get Credentials
  const creds = await getChannelCredentials(payload, 'facebook');
  const targetPageId = pageId || (creds as any)?.pageId;

  if (creds && targetPageId) {
    try {
      console.log(`Fetching Facebook Feed for Page: ${targetPageId}...`);
      const fields = 'id,message,attachments,created_time,permalink_url,shares,comments.summary(true),likes.summary(true)';
      const response = await fetch(`https://graph.facebook.com/v18.0/${targetPageId}/feed?fields=${fields}&access_token=${creds.accessToken}`);
      
      if (response.ok) {
        const data = await response.json();
        const posts: SocialPost[] = data.data.map((item: any) => ({
          platform: 'facebook',
          postId: item.id,
          content: item.message || '',
          media: item.attachments?.data.map((att: any) => ({
            type: att.media_type === 'video' ? 'video' : 'image',
            url: att.media?.image?.src || att.target?.url || '',
            thumbnail: att.media?.image?.src
          })).filter((m: any) => m.url) || [],
          metrics: {
            likes: item.likes?.summary?.total_count || 0,
            comments: item.comments?.summary?.total_count || 0,
            shares: item.shares?.count || 0
          },
          postedAt: item.created_time,
          permalink: item.permalink_url,
          author: { id: targetPageId, name: 'IVY Beauty & Spa' }
        }));
        
        await savePosts(payload, posts);
        console.log(`Synced ${posts.length} Facebook posts.`);
        return;
      } else {
        console.error('Facebook API Error:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching Facebook feed:', error);
    }
  } else {
    console.warn('No Facebook credentials found. Using Mock Data.');
  }
  
  console.log('Simulating Facebook Feed Sync...');
  
  // Mock Data
  const mockPosts: SocialPost[] = [
    {
      platform: 'facebook',
      postId: 'fb_123456789',
      content: '✨ Trải nghiệm liệu trình trẻ hóa da Thermage FLX tại IVY Beauty & Spa! Giảm ngay 30% cho 50 khách hàng đầu tiên. #IVYSpa #Thermage #Beauty',
      media: [
        { type: 'image', url: 'https://placehold.co/600x400/0ABAB5/white?text=Thermage+Promo' }
      ],
      metrics: { likes: 120, comments: 45, shares: 12 },
      postedAt: new Date().toISOString(),
      permalink: 'https://facebook.com/ivyspa/posts/123456789',
      author: { id: 'ivyspa', name: 'IVY Beauty & Spa' }
    }
  ];

  await savePosts(payload, mockPosts);
}

/**
 * Sync Instagram Media
 * Uses Instagram Graph API: /me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count
 */
export async function syncInstagramFeed() {
  const payload = await getPayloadClient();
  const creds = await getChannelCredentials(payload, 'facebook'); // IG often uses FB token
  const igUserId = (creds as any)?.instagramBusinessAccountId;

  if (creds && igUserId) {
    try {
      console.log(`Fetching Instagram Feed for User: ${igUserId}...`);
      const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';
      const response = await fetch(`https://graph.facebook.com/v18.0/${igUserId}/media?fields=${fields}&access_token=${creds.accessToken}`);

      if (response.ok) {
        const data = await response.json();
        const posts: SocialPost[] = data.data.map((item: any) => ({
          platform: 'instagram',
          postId: item.id,
          content: item.caption || '',
          media: [{
            type: item.media_type === 'VIDEO' ? 'video' : 'image',
            url: item.media_url,
            thumbnail: item.thumbnail_url || item.media_url
          }],
          metrics: {
            likes: item.like_count || 0,
            comments: item.comments_count || 0,
            shares: 0
          },
          postedAt: item.timestamp,
          permalink: item.permalink,
          author: { id: igUserId, name: 'IVY Beauty & Spa' }
        }));

        await savePosts(payload, posts);
        console.log(`Synced ${posts.length} Instagram posts.`);
        return;
      } else {
        console.error('Instagram API Error:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching Instagram feed:', error);
    }
  } else {
    console.warn('No Instagram credentials found. Using Mock Data.');
  }
  
  console.log('Simulating Instagram Feed Sync...');

  const mockPosts: SocialPost[] = [
    {
      platform: 'instagram',
      postId: 'ig_987654321',
      content: 'Góc thư giãn cuối tuần tại IVY 🌿\n.\n.\n#relax #spa #hanoi',
      media: [
        { type: 'image', url: 'https://placehold.co/600x600/BF9850/white?text=Relax+Corner' }
      ],
      metrics: { likes: 340, comments: 12, shares: 5 },
      postedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      permalink: 'https://instagram.com/p/abcdef',
      author: { id: 'ivyspa_official', name: 'IVY Beauty & Spa' }
    }
  ];

  await savePosts(payload, mockPosts);
}

/**
 * Sync TikTok Videos
 */
export async function syncTikTokFeed() {
  const payload = await getPayloadClient();
  // const creds = await getChannelCredentials(payload, 'tiktok');

  console.log('Simulating TikTok Feed Sync...');

  const mockPosts: SocialPost[] = [
    {
      platform: 'tiktok',
      postId: 'tt_11223344',
      content: 'Biến hình cùng IVY Spa! 💅✨ #transformation #beauty #fyp',
      media: [
        { 
          type: 'video', 
          url: 'https://example.com/video.mp4', 
          thumbnail: 'https://placehold.co/400x700/2B2C28/white?text=TikTok+Thumb' 
        }
      ],
      metrics: { likes: 1500, comments: 300, shares: 500, views: 50000 },
      postedAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      permalink: 'https://tiktok.com/@ivyspa/video/11223344',
      author: { id: 'ivyspa.vn', name: 'IVY Beauty & Spa Official' }
    }
  ];

  await savePosts(payload, mockPosts);
}

/**
 * Save posts to PayloadCMS, updating if exists
 */
async function savePosts(payload: Payload, posts: SocialPost[]) {
  for (const post of posts) {
    try {
      const existing = await payload.find({
        collection: 'social-feeds' as any,
        where: { postId: { equals: post.postId } },
      });

      if (existing.docs.length > 0) {
        // Update
        await payload.update({
          collection: 'social-feeds' as any,
          id: existing.docs[0].id,
          data: {
            content: post.content,
            metrics: post.metrics,
            media: post.media,
            // Don't update postedAt to keep original
          } as any,
        });
        console.log(`Updated ${post.platform} post: ${post.postId}`);
      } else {
        // Create
        await payload.create({
          collection: 'social-feeds' as any,
          data: post as any,
        });
        console.log(`Created ${post.platform} post: ${post.postId}`);
      }
    } catch (error) {
      console.error(`Failed to save ${post.platform} post ${post.postId}:`, error);
    }
  }
}
