'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Copy, Gift, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export interface PromotionItem {
  id: string;
  type: 'coupon' | 'gift-card';
  title: string;
  description: string;
  code?: string;
  value?: string;
  link?: string;
  color?: 'primary' | 'gold';
}

interface PromotionsCarouselProps {
  items: PromotionItem[];
}

export function PromotionsCarousel({ items }: PromotionsCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const scrollAmount = direction === 'left' ? -400 : 400;
      current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Đã sao chép mã ưu đãi!');
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="relative group mb-12">
      {/* Navigation Buttons */}
      {items.length > 2 && (
        <>
          <button 
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg border border-gray-100 flex items-center justify-center text-gray-600 hover:text-spa-primary hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 disabled:opacity-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg border border-gray-100 flex items-center justify-center text-gray-600 hover:text-spa-primary hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 disabled:opacity-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Carousel Container */}
      <div 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {items.map((item) => (
          <div 
            key={item.id}
            className={cn(
              "min-w-[300px] md:min-w-[400px] flex-shrink-0 snap-center rounded-xl border p-8 relative overflow-hidden transition-all duration-300 hover:shadow-lg",
              item.color === 'gold' 
                ? "bg-gradient-to-r from-spa-gold/10 to-spa-gold/5 border-spa-gold/20" 
                : "bg-gradient-to-r from-spa-primary/10 to-spa-primary/5 border-spa-primary/20"
            )}
          >
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                {item.type === 'gift-card' ? (
                  <Gift className={cn("w-6 h-6", item.color === 'gold' ? "text-spa-gold" : "text-spa-primary")} />
                ) : (
                  <Tag className={cn("w-6 h-6", item.color === 'gold' ? "text-spa-gold" : "text-spa-primary")} />
                )}
                <h3 className="font-playfair text-2xl font-bold text-spa-ink">{item.title}</h3>
              </div>
              
              <p className="text-gray-600 mb-6 font-futura min-h-[3rem]">{item.description}</p>
              
              {item.type === 'coupon' && item.code && (
                <button 
                  onClick={() => copyCode(item.code!)}
                  className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-dashed border-spa-primary text-spa-primary font-bold font-montserrat hover:bg-spa-primary/5 transition-colors"
                >
                  CODE: {item.code}
                  <Copy className="w-4 h-4" />
                </button>
              )}

              {item.type === 'gift-card' && (
                <button className={cn(
                  "font-bold font-montserrat hover:underline flex items-center gap-1",
                  item.color === 'gold' ? "text-spa-gold" : "text-spa-primary"
                )}>
                  Xem chi tiết &rarr;
                </button>
              )}
            </div>

            {/* Decorative Blob */}
            <div className={cn(
              "absolute -right-6 -bottom-6 w-32 h-32 rounded-full blur-2xl",
              item.color === 'gold' ? "bg-spa-gold/10" : "bg-spa-primary/10"
            )}></div>
          </div>
        ))}
      </div>
    </div>
  );
}
