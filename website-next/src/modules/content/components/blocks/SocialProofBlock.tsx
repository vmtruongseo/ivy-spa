import React from 'react';
import SocialProofStats from '@/components/home/SocialProofStats';

type SocialProofBlockProps = {
  stats: {
    value: string;
    label: string;
    sublabel?: string;
    icon: 'Star' | 'Users' | 'BadgeCheck';
  }[];
};

export const SocialProofBlock: React.FC<SocialProofBlockProps> = (props) => {
  const { stats } = props;

  if (!stats || !Array.isArray(stats)) {
    return null;
  }

  return <SocialProofStats stats={stats} />;
};
