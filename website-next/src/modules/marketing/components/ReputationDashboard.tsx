'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { SocialConnect } from './SocialConnect';

// Type definition based on ReputationLogs collection
export interface ReputationItem {
  id: string;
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
  createdAt: string;
}

interface ReputationDashboardProps {
  items: ReputationItem[];
  className?: string;
}

const SentimentIcon = ({ sentiment }: { sentiment: string }) => {
  switch (sentiment) {
    case 'positive': return <ThumbsUp className="w-4 h-4 text-green-600" />;
    case 'negative': return <ThumbsDown className="w-4 h-4 text-red-600" />;
    default: return <Minus className="w-4 h-4 text-gray-600" />;
  }
};

const SourceBadge = ({ source }: { source: string }) => {
  const colors: Record<string, string> = {
    google: 'bg-blue-100 text-blue-800',
    facebook: 'bg-indigo-100 text-indigo-800',
    tiktok: 'bg-black text-white',
    csat: 'bg-green-100 text-green-800',
  };
  return (
    <Badge className={cn("capitalize", colors[source] || 'bg-gray-100')}>
      {source}
    </Badge>
  );
};

export function ReputationDashboard({ items, className }: ReputationDashboardProps) {
  const [localItems, setLocalItems] = useState(items);

  const handleSentimentChange = (id: string, newSentiment: string) => {
    setLocalItems(prev => prev.map(item => 
      item.id === id ? { ...item, sentiment: newSentiment as any } : item
    ));
    toast.success("Sentiment updated");
  };

  // Metrics Calculation
  const totalReviews = localItems.length;
  const avgRating = localItems.reduce((acc, item) => acc + (item.score || 0), 0) / (localItems.filter(i => i.score).length || 1);
  const positiveCount = localItems.filter(i => i.sentiment === 'positive').length;
  const negativeCount = localItems.filter(i => i.sentiment === 'negative').length;

  return (
    <div className={cn("space-y-6", className)}>
      <SocialConnect />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReviews}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              {avgRating.toFixed(1)} <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Positive Sentiment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {Math.round((positiveCount / totalReviews) * 100) || 0}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Needs Attention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{negativeCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Review List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {localItems.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg bg-white hover:bg-gray-50 transition-colors">
                {/* Avatar / Author */}
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                    {item.author.name.charAt(0)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-grow space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{item.author.name}</span>
                      <SourceBadge source={item.source} />
                      {item.score && (
                        <span className="flex items-center text-yellow-500 text-sm">
                          {item.score} <Star className="w-3 h-3 fill-current" />
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-700">{item.content}</p>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span>Sentiment:</span>
                      <Select 
                        defaultValue={item.sentiment} 
                        onValueChange={(v) => handleSentimentChange(item.id, v)}
                      >
                        <SelectTrigger className="h-6 w-[110px] text-xs border-none shadow-none bg-transparent hover:bg-accent px-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="positive">
                            <div className="flex items-center gap-2 text-green-600">
                              <ThumbsUp className="w-3 h-3" /> Positive
                            </div>
                          </SelectItem>
                          <SelectItem value="neutral">
                            <div className="flex items-center gap-2 text-gray-500">
                              <Minus className="w-3 h-3" /> Neutral
                            </div>
                          </SelectItem>
                          <SelectItem value="negative">
                            <div className="flex items-center gap-2 text-red-600">
                              <ThumbsDown className="w-3 h-3" /> Negative
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <span>•</span>
                    <span className={cn(
                      "capitalize font-medium",
                      item.status === 'new' ? "text-blue-600" : "text-green-600"
                    )}>
                      Status: {item.status}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex flex-col gap-2">
                  {item.status === 'new' && (
                    <Button size="sm" variant="outline" className="w-full sm:w-auto">
                      <MessageSquare className="w-4 h-4 mr-2" /> Reply
                    </Button>
                  )}
                  {item.status === 'replied' && (
                    <Button size="sm" variant="ghost" disabled className="w-full sm:w-auto">
                      Replied
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
