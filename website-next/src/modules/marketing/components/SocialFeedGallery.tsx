'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Facebook, Instagram, Youtube, Video, RefreshCw } from 'lucide-react'; // Assuming lucide-react is installed
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { triggerSocialSync } from '../actions/social-actions';

// Type definition based on SocialFeeds collection
export interface SocialFeedItem {
  id: string;
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube';
  postId: string;
  content?: string;
  media?: {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
  }[];
  metrics?: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
  };
  postedAt?: string;
  permalink?: string;
}

interface SocialFeedGalleryProps {
  posts: SocialFeedItem[];
  className?: string;
}

const PlatformIcon = ({ platform }: { platform: string }) => {
  switch (platform) {
    case 'facebook': return <Facebook className="w-4 h-4 text-blue-600" />;
    case 'instagram': return <Instagram className="w-4 h-4 text-pink-600" />;
    case 'tiktok': return <Video className="w-4 h-4 text-black" />; // Lucide doesn't have TikTok icon yet
    case 'youtube': return <Youtube className="w-4 h-4 text-red-600" />;
    default: return null;
  }
};

export function SocialFeedGallery({ posts, className }: SocialFeedGalleryProps) {
  const [filter, setFilter] = useState<string>('all');
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      // Trigger sync for all platforms
      await Promise.all([
        triggerSocialSync('facebook'),
        triggerSocialSync('instagram'),
        triggerSocialSync('tiktok')
      ]);
      toast.success('Social feeds synced successfully');
      // Optional: Refresh page
      window.location.reload();
    } catch (error) {
      toast.error('Failed to sync social feeds');
    } finally {
      setSyncing(false);
    }
  };

  const filteredPosts = filter === 'all' 
    ? posts 
    : posts.filter(post => post.platform === filter);

  return (
    <div className={cn("w-full space-y-6", className)}>
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <h2 className="text-3xl font-playfair font-bold text-ivy-text">
          Follow Us @IVYSpa
        </h2>
        <p className="text-muted-foreground max-w-2xl">
          Cập nhật những xu hướng làm đẹp mới nhất và các ưu đãi độc quyền.
        </p>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSync} 
          disabled={syncing}
          className="mt-2"
        >
          <RefreshCw className={cn("mr-2 h-4 w-4", syncing && "animate-spin")} />
          Sync Feeds
        </Button>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={setFilter}>
        <div className="flex justify-center mb-8">
          <TabsList>
            <TabsTrigger value="all">All Updates</TabsTrigger>
            <TabsTrigger value="facebook">Facebook</TabsTrigger>
            <TabsTrigger value="instagram">Instagram</TabsTrigger>
            <TabsTrigger value="tiktok">TikTok</TabsTrigger>
          </TabsList>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-none shadow-sm bg-white">
              <CardHeader className="p-4 flex flex-row items-center gap-3 border-b border-gray-100">
                <div className="p-2 bg-gray-50 rounded-full">
                  <PlatformIcon platform={post.platform} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold capitalize">{post.platform}</span>
                  <span className="text-xs text-muted-foreground">
                    {post.postedAt ? new Date(post.postedAt).toLocaleDateString('vi-VN') : ''}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="p-0 relative aspect-square bg-gray-100">
                {post.media && post.media.length > 0 && (
                  post.media[0].type === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center bg-black/5">
                      <Video className="w-12 h-12 text-white/80" />
                      {/* Placeholder for video thumbnail if available */}
                      {post.media[0].thumbnail && (
                         <Image 
                           src={post.media[0].thumbnail} 
                           alt="Video thumbnail"
                           fill
                           className="object-cover"
                         />
                      )}
                    </div>
                  ) : (
                    <Image 
                      src={post.media[0].url} 
                      alt="Social post"
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-500"
                    />
                  )
                )}
              </CardContent>

              <CardFooter className="p-4 flex flex-col items-start gap-2">
                <p className="text-sm text-gray-600 line-clamp-3 font-futura">
                  {post.content}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground w-full pt-2 border-t border-gray-50">
                  <span className="flex items-center gap-1">
                    ❤️ {post.metrics?.likes || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    💬 {post.metrics?.comments || 0}
                  </span>
                  {post.permalink && (
                    <a 
                      href={post.permalink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="ml-auto text-ivy-primary hover:underline"
                    >
                      View Post
                    </a>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
