import React from 'react';
import Link from 'next/link';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Button } from '@/components/ui/button';
import { Calendar, Tag, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export type PromotionItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: string;
  discountValue: string;
  startDate: string;
  endDate: string;
  isExpired?: boolean;
};

export const PromotionCard = ({ item }: { item: PromotionItem }) => {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-border/50 flex flex-col h-full">
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={item.image}
          fallbackSrc="/images/placeholder-promo.jpg"
          alt={item.title}
          fill
          className={`object-cover group-hover:scale-105 transition-transform duration-500 ${item.isExpired ? 'grayscale' : ''}`}
        />
        <div className="absolute top-4 left-4 bg-ivy-primary/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
          <Tag className="w-3 h-3" />
          {item.discountValue}
        </div>
        {item.isExpired && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold uppercase transform -rotate-12 border-2 border-white">
              Đã kết thúc
            </span>
          </div>
        )}
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <Calendar className="w-3 h-3" />
          <span>{new Date(item.endDate).toLocaleDateString('vi-VN')}</span>
        </div>
        
        <h3 className="font-playfair font-bold text-lg mb-3 group-hover:text-ivy-primary transition-colors line-clamp-2">
          {item.title}
        </h3>
        
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-grow">
          {item.description}
        </p>
        
        <div className="pt-4 border-t border-border/50">
          <Link href={`/promotions/${item.slug}`} className="w-full">
            <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
              Xem chi tiết
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
