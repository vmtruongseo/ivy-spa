import React, { useState } from 'react';
import { Star, ThumbsUp, Maximize2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { ReviewDetailModal } from './ReviewDetailModal';

export type Review = {
  id: string;
  author: string;
  avatar?: string;
  rating: number;
  date: string;
  content: string;
  platform: 'google' | 'facebook';
  likes?: number;
  images?: string[];
  service?: string;
  staff?: string;
};

export const ReviewsList = ({ reviews }: { reviews: Review[] }) => {
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  return (
    <>
      <div className="space-y-6">
        {reviews.map((review) => (
          <div 
            key={review.id} 
            className="bg-white p-6 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => setSelectedReview(review)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={review.avatar} alt={review.author} />
                  <AvatarFallback>{review.author[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-sm">{review.author}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{review.date}</span>
                    <span>•</span>
                    <span className="capitalize">{review.platform}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="text-muted-foreground mb-4 leading-relaxed line-clamp-3 group-hover:text-foreground transition-colors">
              {review.content}
            </p>

            {review.images && review.images.length > 0 && (
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                {review.images.map((img, idx) => (
                  <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 border border-border">
                    <ImageWithFallback
                      src={img}
                      fallbackSrc="/images/placeholder-review.jpg"
                      alt={`Review image ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                    {idx === 0 && review.images!.length > 1 && (
                       <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Maximize2 className="w-5 h-5 text-white drop-shadow-md" />
                       </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
               <div className="flex items-center gap-4">
                <button 
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Handle like logic here
                  }}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Hữu ích ({review.likes || 0})</span>
                </button>
               </div>
               <span className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                 Xem chi tiết →
               </span>
            </div>
          </div>
        ))}
      </div>

      <ReviewDetailModal 
        isOpen={!!selectedReview} 
        onClose={() => setSelectedReview(null)} 
        review={selectedReview} 
      />
    </>
  );
};
