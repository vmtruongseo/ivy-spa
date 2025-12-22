import React from 'react';
import { Store, TrendingUp, Trophy, Zap } from 'lucide-react';
import BrandStory from '@/components/about/BrandStory';

type TimelineItem = {
  year: string;
  title: string;
  description?: string;
  icon: 'store' | 'trendingUp' | 'trophy' | 'zap';
  highlights?: { text: string }[];
};

type TimelineBlockProps = {
  items: TimelineItem[];
};

const iconMap = {
  store: Store,
  trendingUp: TrendingUp,
  trophy: Trophy,
  zap: Zap,
};

export const TimelineBlock: React.FC<TimelineBlockProps> = ({ items }) => {
  // Map CMS items to BrandStory structure
  const mappedTimeline = items?.map(item => ({
    year: item.year,
    title: item.title,
    description: item.description || '',
    icon: item.icon,
    highlights: item.highlights?.map(h => h.text),
    current: false, // Could expose in CMS if needed
  }));

  return <BrandStory timeline={mappedTimeline} />;
};
