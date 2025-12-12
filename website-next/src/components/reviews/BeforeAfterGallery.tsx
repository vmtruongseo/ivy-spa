import React, { useState } from 'react';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { GalleryModal } from './GalleryModal';

export interface BeforeAfterItem {
  id: string;
  title: string;
  beforeImage: string;
  afterImage: string;
  service: string;
  result: string;
}

interface BeforeAfterGalleryProps {
  items?: BeforeAfterItem[];
}

export function BeforeAfterGallery({ items = [] }: BeforeAfterGalleryProps) {
  const [selectedItem, setSelectedItem] = useState<BeforeAfterItem | null>(null);

  if (items.length === 0) {
    return <div className="text-center text-muted-foreground py-8">Chưa có hình ảnh thực tế nào.</div>;
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <div 
            key={item.id} 
            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-border/50 cursor-pointer"
            onClick={() => setSelectedItem(item)}
          >
            <div className="relative h-64 flex">
              <div className="w-1/2 relative border-r border-white/20">
                <ImageWithFallback
                  src={item.beforeImage}
                  fallbackSrc="/images/placeholder-before.jpg"
                  alt={`Before ${item.title}`}
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                  Before
                </div>
              </div>
              <div className="w-1/2 relative">
                <ImageWithFallback
                  src={item.afterImage}
                  fallbackSrc="/images/placeholder-after.jpg"
                  alt={`After ${item.title}`}
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-2 right-2 bg-ivy-primary/90 text-white text-xs px-2 py-1 rounded">
                  After
                </div>
              </div>
              
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="bg-white/90 text-foreground p-3 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                  <Maximize2 className="w-6 h-6" />
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="secondary" className="bg-ivy-primary/10 text-ivy-primary hover:bg-ivy-primary/20">
                  {item.service}
                </Badge>
              </div>
              <h3 className="font-playfair font-bold text-lg mb-2 group-hover:text-ivy-primary transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Kết quả: <span className="text-foreground font-medium">{item.result}</span>
              </p>
              <button className="text-sm font-medium text-ivy-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                Xem chi tiết <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <GalleryModal 
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)} 
        item={selectedItem} 
      />
    </>
  );
}
