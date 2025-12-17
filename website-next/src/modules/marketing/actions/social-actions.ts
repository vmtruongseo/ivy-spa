'use server'

import { syncFacebookFeed, syncInstagramFeed, syncTikTokFeed } from './social-sync';
import { fetchFacebookReviews } from './reputation';

export async function triggerSocialSync(platform: 'facebook' | 'instagram' | 'tiktok') {
  try {
    switch (platform) {
      case 'facebook':
        await syncFacebookFeed();
        await fetchFacebookReviews(); // Also sync reviews
        break;
      case 'instagram':
        await syncInstagramFeed();
        break;
      case 'tiktok':
        await syncTikTokFeed();
        break;
    }
    return { success: true, message: `Synced ${platform} successfully` };
  } catch (error: any) {
    console.error(`Sync ${platform} error:`, error);
    return { success: false, message: error.message };
  }
}
