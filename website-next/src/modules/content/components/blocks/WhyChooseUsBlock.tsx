import React from 'react';
import CoreValues from '@/components/home/CoreValues';

type WhyChooseUsBlockProps = {
  title: string;
  subtitle?: string;
  features: {
    title: string;
    description: string;
    icon: string;
    list?: { text: string }[];
    isPrimary?: boolean;
    badge?: string;
  }[];
};

export const WhyChooseUsBlock: React.FC<WhyChooseUsBlockProps> = (props) => {
  const { features } = props;

  if (!features || !Array.isArray(features)) {
    return null;
  }

  const mappedFeatures = features.map((feature) => ({
    title: feature.title,
    description: feature.description,
    icon: feature.icon,
    list: feature.list?.map(l => l.text) || [],
    isPrimary: feature.isPrimary,
    badge: feature.badge,
  }));

  return <CoreValues data={{ features: mappedFeatures }} />;
};
