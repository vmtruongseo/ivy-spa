'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Campaign } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Megaphone } from 'lucide-react';
import { format } from 'date-fns';

interface CampaignDetailViewProps {
  campaign: Campaign;
}

export default function CampaignDetailView({ campaign }: CampaignDetailViewProps) {
  const router = useRouter();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{campaign.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant={['processing', 'sent'].includes(campaign.status || '') ? 'default' : 'secondary'} className="capitalize">
                {campaign.status}
              </Badge>
              <span className="flex items-center gap-1">
                <Megaphone className="h-3 w-3" /> {campaign.type}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {/* Placeholder for Edit Dialog */}
          <Button variant="outline" disabled>Edit Campaign (Coming Soon)</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-base">{campaign.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Type</label>
                  <p className="text-base capitalize">{campaign.type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Scheduled At</label>
                  <p className="text-base">
                    {campaign.scheduledAt ? format(new Date(campaign.scheduledAt), 'PPP') : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Audience</label>
                  <p className="text-base capitalize">
                    {campaign.targetAudience}
                  </p>
                </div>
              </div>
              
              {campaign.subject && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-muted-foreground">Subject</label>
                  <p className="text-base mt-1">{campaign.subject}</p>
                </div>
              )}
              
              {campaign.content && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-muted-foreground">Content</label>
                  <p className="text-base mt-1 whitespace-pre-wrap">{campaign.content}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats or other info */}
          <Card>
            <CardHeader>
              <CardTitle>Performance</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-muted-foreground text-sm">Campaign metrics will appear here.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
