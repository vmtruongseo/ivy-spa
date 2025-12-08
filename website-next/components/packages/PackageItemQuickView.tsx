'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Eye, X, Clock, Check, Sparkles, ShoppingBag } from 'lucide-react';
import { Dialog, DialogContent, DialogClose, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

interface PackageItemQuickViewProps {
  item: any; // Polymorphic item (Service or Product)
  type: 'service' | 'product';
}

export function PackageItemQuickView({ item, type }: PackageItemQuickViewProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Extract data based on type
  const name = typeof item.name === 'string' ? item.name : (item.name?.vi || item.name?.en || 'Unknown Item');
  const description = typeof item.description === 'string' ? item.description : (item.description?.vi || item.description?.en || '');
  
  // Image handling
  const imageSrc = item.image?.url || item.image || (type === 'service' ? DEFAULT_IMAGES.service : DEFAULT_IMAGES.product);
  
  // Price handling
  const price = item.price || 0;
  const duration = item.duration; // Only for services

  // Highlights/Benefits
  const highlights = item.highlights || [];
  const benefits = item.benefits || [];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-ivy-primary hover:bg-ivy-primary/5 gap-1 h-8 px-2">
          <Eye className="w-4 h-4" />
          <span className="text-xs">Quick View</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-white border-none shadow-2xl sm:rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh] overflow-y-auto md:overflow-hidden">
          
          {/* Left Side: Image */}
          <div className="relative h-64 md:h-full w-full bg-gray-50">
            <ImageWithFallback
              src={imageSrc}
              fallbackSrc={type === 'service' ? DEFAULT_IMAGES.service : DEFAULT_IMAGES.product}
              alt={name}
              fill
              className="object-cover"
            />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-ivy-primary text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">
              {type === 'service' ? 'Service' : 'Product'}
            </div>
          </div>

          {/* Right Side: Content */}
          <div className="flex flex-col p-6 md:p-8 overflow-y-auto max-h-[600px]">
            <div className="flex justify-end mb-2">
              <DialogClose className="rounded-full p-1 hover:bg-gray-100 transition-colors">
                <X className="h-5 w-5 text-gray-500" />
              </DialogClose>
            </div>

            <DialogTitle className="font-playfair text-2xl font-bold text-gray-900 mb-3">
              {name}
            </DialogTitle>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-xl font-bold text-ivy-primary font-montserrat">
                {price > 0 ? formatCurrency(price) : 'Included in Package'}
              </span>
              {duration && (
                <div className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  <Clock className="h-3.5 w-3.5" />
                  {duration} min
                </div>
              )}
            </div>

            <div className="prose prose-sm text-gray-600 mb-6 flex-grow">
              <p className="text-base leading-relaxed">{description}</p>
              
              {/* Highlights */}
              {highlights.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#BF9850]" />
                    Highlights
                  </h4>
                  <ul className="space-y-2">
                    {highlights.map((h: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-ivy-primary mt-1.5 shrink-0" />
                        <span>{h.text || h.title || h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {benefits.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Key Benefits
                  </h4>
                  <ul className="space-y-2">
                    {benefits.map((b: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                        <span>{b.title || b.description || b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
