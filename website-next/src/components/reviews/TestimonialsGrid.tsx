import React, { useState } from 'react';
import { Play, Quote } from 'lucide-react';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { TestimonialModal } from './TestimonialModal';

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  quote: string;
  image: string;
  videoThumbnail?: string;
}

interface TestimonialsGridProps {
  items?: TestimonialItem[];
}

export function TestimonialsGrid({ items = [] }: TestimonialsGridProps) {
  const [selectedItem, setSelectedItem] = useState<TestimonialItem | null>(null);

  if (items.length === 0) {
    return <div className="text-center text-muted-foreground py-8">Chưa có đánh giá nào.</div>;
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((item) => (
          <div 
            key={item.id} 
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border/50"
          >
            <div 
              className="relative h-48 group cursor-pointer"
              onClick={() => setSelectedItem(item)}
            >
              <ImageWithFallback
                src={item.videoThumbnail || '/images/placeholder-video.jpg'}
                fallbackSrc="/images/placeholder-video.jpg"
                alt={item.author}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center pl-1 group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 text-ivy-primary fill-ivy-primary" />
                </div>
              </div>
            </div>
            
            <div className="p-6 text-center relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border-4 border-white overflow-hidden shadow-sm">
                <ImageWithFallback
                  src={item.image}
                  fallbackSrc="/images/placeholder-avatar.jpg"
                  alt={item.author}
                  fill
                  className="object-cover"
                />
              </div>
              
              <div className="mt-8 mb-4">
                <Quote className="w-8 h-8 text-ivy-primary/20 mx-auto mb-2" />
                <p className="text-muted-foreground italic text-sm leading-relaxed">
                  "{item.quote}"
                </p>
              </div>
              
              <div>
                <h4 className="font-bold text-foreground">{item.author}</h4>
                <p className="text-xs text-ivy-primary font-medium uppercase tracking-wide">
                  {item.role}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <TestimonialModal 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)} 
        item={selectedItem} 
      />
    </>
  );
}
