import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogClose,
} from '@/components/ui/dialog';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any; // Replace with proper type
}

export function GalleryModal({ isOpen, onClose, item }: GalleryModalProps) {
  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl p-0 bg-black/95 border-none text-white overflow-hidden">
        <DialogClose className="absolute right-4 top-4 z-50 rounded-full bg-white/10 p-2 hover:bg-white/20 transition-colors">
          <X className="h-4 w-4 text-white" />
        </DialogClose>
        
        <div className="flex flex-col md:flex-row h-[80vh] md:h-[70vh]">
          {/* Before Image */}
          <div className="relative w-full md:w-1/2 h-1/2 md:h-full border-b md:border-b-0 md:border-r border-white/10">
            <ImageWithFallback
              src={item.beforeImage}
              fallbackSrc="/images/placeholder-before.jpg"
              alt={`Before ${item.title}`}
              fill
              className="object-contain"
            />
            <div className="absolute top-4 left-4 bg-black/60 text-white text-sm px-3 py-1 rounded backdrop-blur-sm">
              Before
            </div>
          </div>

          {/* After Image */}
          <div className="relative w-full md:w-1/2 h-1/2 md:h-full">
            <ImageWithFallback
              src={item.afterImage}
              fallbackSrc="/images/placeholder-after.jpg"
              alt={`After ${item.title}`}
              fill
              className="object-contain"
            />
            <div className="absolute top-4 right-4 bg-ivy-primary/90 text-white text-sm px-3 py-1 rounded backdrop-blur-sm">
              After
            </div>
          </div>
        </div>

        <div className="p-6 bg-black/50 backdrop-blur-md absolute bottom-0 left-0 right-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-playfair font-bold text-xl mb-1">{item.title}</h3>
              <p className="text-sm text-gray-300">
                Kết quả: <span className="text-white font-medium">{item.result}</span>
              </p>
            </div>
            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none">
              {item.service}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
