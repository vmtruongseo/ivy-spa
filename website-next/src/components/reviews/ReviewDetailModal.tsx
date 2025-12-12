import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, ThumbsUp } from 'lucide-react';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface ReviewDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: any; // Replace with proper type
}

export function ReviewDetailModal({ isOpen, onClose, review }: ReviewDetailModalProps) {
  if (!review) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden gap-0">
        <div className="flex flex-col md:flex-row h-full overflow-hidden">
          {/* Left Side: Images (if any) */}
          {review.images && review.images.length > 0 && (
            <div className="w-full md:w-1/2 bg-black/5 flex items-center justify-center p-4 border-r">
               <div className="grid grid-cols-1 gap-4 w-full h-full overflow-y-auto max-h-[400px] md:max-h-[600px] pr-2">
                 {review.images.map((img: string, idx: number) => (
                   <div key={idx} className="relative w-full aspect-video rounded-lg overflow-hidden shadow-sm border">
                     <ImageWithFallback
                       src={img}
                       fallbackSrc="/images/placeholder-review.jpg"
                       alt={`Review image ${idx + 1}`}
                       fill
                       className="object-cover"
                     />
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* Right Side: Content */}
          <div className={`w-full ${review.images?.length ? 'md:w-1/2' : 'w-full'} flex flex-col h-full`}>
            <DialogHeader className="p-6 border-b shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={review.avatar} alt={review.author} />
                    <AvatarFallback>{review.author?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-base font-bold">{review.author}</DialogTitle>
                    <DialogDescription className="text-xs flex items-center gap-2">
                      <span>{review.date}</span>
                      {review.platform && (
                        <>
                          <span>•</span>
                          <span className="capitalize">{review.platform}</span>
                        </>
                      )}
                    </DialogDescription>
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
            </DialogHeader>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4">
                {review.service && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="secondary" className="font-normal">
                      Dịch vụ: {review.service}
                    </Badge>
                  </div>
                )}
                
                {review.staff && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline" className="font-normal">
                      KTV: {review.staff}
                    </Badge>
                  </div>
                )}

                <div className="prose prose-sm max-w-none text-foreground leading-relaxed">
                  <p>{review.content}</p>
                </div>
              </div>
            </ScrollArea>

            <div className="p-6 border-t bg-muted/10 shrink-0">
              <div className="flex items-center justify-between">
                <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ThumbsUp className="w-4 h-4" />
                  <span>Hữu ích ({review.likes || 0})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
