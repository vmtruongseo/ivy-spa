'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface Stat {
  value: string;
  label: string;
  suffix?: string;
}

interface SocialProofBlockProps {
  block: {
    stats: Stat[];
    backgroundImage?: any; // Media
  };
}

export const SocialProofBlock = ({ block }: SocialProofBlockProps) => {
  if (!block.stats || block.stats.length === 0) return null;

  return (
    <section className="py-16 bg-ivy-primary/5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {block.stats.map((stat, index) => (
            <div key={index} className="space-y-2">
              <div className="font-playfair text-4xl md:text-5xl font-bold text-ivy-primary">
                {stat.value}{stat.suffix}
              </div>
              <div className="font-futura text-sm md:text-base text-gray-600 uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
