'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Facebook, Instagram, Youtube, Video, Globe, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface SocialConnectProps {
  className?: string;
}

export function SocialConnect({ className }: SocialConnectProps) {
  const [status, setStatus] = useState<Record<string, boolean>>({
    facebook: false,
    google: false,
    tiktok: false,
    zalo: false
  });

  useEffect(() => {
    // Check connection status (Mock)
    // In real app, fetch from /api/integrations/status
    setStatus({
      facebook: localStorage.getItem('ivy_fb_token') ? true : false,
      google: localStorage.getItem('ivy_google_token') ? true : false,
      tiktok: false,
      zalo: false
    });

    // Listen for messages from popup
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data.type === 'OAUTH_SUCCESS') {
        const { provider, token } = event.data;
        toast.success(`Connected to ${provider} successfully!`);
        localStorage.setItem(`ivy_${provider}_token`, token);
        setStatus(prev => ({ ...prev, [provider]: true }));
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnect = (provider: string) => {
    const width = 600;
    const height = 700;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    
    // Open the connect page
    window.open(
      `/webapp/marketing/connect/${provider}`,
      `Connect ${provider}`,
      `width=${width},height=${height},top=${top},left=${left}`
    );
  };

  const handleDisconnect = (provider: string) => {
    localStorage.removeItem(`ivy_${provider}_token`);
    setStatus(prev => ({ ...prev, [provider]: false }));
    toast.info(`Disconnected from ${provider}`);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Social Channels</CardTitle>
        <CardDescription>Connect your social accounts to sync feeds and reviews.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Facebook */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <Facebook className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="font-medium">Facebook Page</div>
              <div className="text-xs text-muted-foreground">Sync Posts & Reviews</div>
            </div>
          </div>
          {status.facebook ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
              <Button variant="ghost" size="sm" onClick={() => handleDisconnect('facebook')} className="text-red-500 h-8">
                Disconnect
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => handleConnect('facebook')}>Connect</Button>
          )}
        </div>

        {/* Google */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-full">
              <Globe className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="font-medium">Google Business</div>
              <div className="text-xs text-muted-foreground">Sync Reviews & Maps</div>
            </div>
          </div>
          {status.google ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
              <Button variant="ghost" size="sm" onClick={() => handleDisconnect('google')} className="text-red-500 h-8">
                Disconnect
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => handleConnect('google')}>Connect</Button>
          )}
        </div>

        {/* TikTok */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black rounded-full">
              <Video className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-medium">TikTok Channel</div>
              <div className="text-xs text-muted-foreground">Sync Videos</div>
            </div>
          </div>
          <Button size="sm" variant="outline" disabled>Coming Soon</Button>
        </div>
      </CardContent>
    </Card>
  );
}
