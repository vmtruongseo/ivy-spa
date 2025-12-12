'use client';

import React from 'react';
import { PromotionCard, PromotionItem } from './PromotionCard';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

type PromotionsListProps = {
  items: PromotionItem[];
  mode?: 'grid' | 'carousel';
};

export const PromotionsList = ({ items, mode = 'carousel' }: PromotionsListProps) => {
  if (mode === 'grid') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <PromotionCard key={item.id} item={item} />
        ))}
      </div>
    );
  }

  return (
    <Carousel
      opts={{
        align: 'start',
        loop: true,
      }}
      className="w-full"
    >
      <CarouselContent className="-ml-4">
        {items.map((item) => (
          <CarouselItem key={item.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
            <PromotionCard item={item} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="hidden md:block">
        <CarouselPrevious />
        <CarouselNext />
      </div>
    </Carousel>
  );
};
