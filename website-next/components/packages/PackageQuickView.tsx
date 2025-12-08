'use client';

import React, { useState } from 'react';
import { Eye, X, Clock, CheckCircle, Sparkles, Star, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogClose, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/utils';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Package } from '@/src/types/package-shim';
import { PackageAddToCartButton } from './PackageAddToCartButton';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';

interface PackageQuickViewProps {
  pkg: Package;
}

export function PackageQuickView({ pkg }: PackageQuickViewProps) {
  const [isOpen, setIsOpen] = useState(false);

  const name = typeof pkg.name === 'string' ? pkg.name : pkg.name?.vi;
  const description = typeof pkg.description === 'string' ? pkg.description : pkg.description?.vi;
  
  // Image handling
  const getImageUrl = (media: any) => {
    if (!media) return null;
    if (typeof media === 'string') return media;
    return media.url;
  };
  
  const firstItem = pkg.items?.[0]?.item?.value || pkg.items?.[0]?.item;
  const mainImage = getImageUrl(pkg.image) || getImageUrl(firstItem?.image) || getImageUrl(firstItem?.images?.[0]?.image) || DEFAULT_IMAGES.service;

  // Prepare included items for cart
  const includedItemsForCart = pkg.items?.map((item: any) => {
      const relationType = item.item?.relationTo;
      const value = item.item?.value || item.item;
      const itemName = typeof value === 'object' 
          ? (value.name?.vi || value.name) 
          : (relationType === 'products' ? 'Product' : 'Service');
      
      return {
          name: itemName,
          quantity: item.quantity,
          type: relationType === 'products' ? 'product' as const : 'service' as const
      };
  }) || [];

  // Aggregate highlights and benefits
  const allHighlights = pkg.items?.flatMap((i: any) => {
      const item = i.item?.value || i.item;
      return item?.highlights || [];
  }).filter(Boolean) || [];

  const allBenefits = pkg.items?.flatMap((i: any) => {
      const item = i.item?.value || i.item;
      return item?.benefits || [];
  }).filter(Boolean) || [];

  // Helper to safely get text from localized fields
  const getText = (val: any) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    return val.vi || val.en || '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button
            className="p-2.5 rounded-full bg-white text-gray-500 hover:text-ivy-primary hover:bg-ivy-primary/5 transition-colors shadow-sm border border-gray-100"
            title="Quick View"
        >
            <Eye className="w-4 h-4" />
        </button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white border-none shadow-2xl sm:rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh] overflow-y-auto md:overflow-hidden">
          
          {/* Left Side: Image */}
          <div className="relative h-64 md:h-full w-full bg-gray-50">
            <ImageWithFallback
            src={mainImage}
            fallbackSrc={DEFAULT_IMAGES.service}
            alt={name || 'Package'}
            fill
            className="object-cover"
            />
            <div className="absolute top-4 left-4 bg-ivy-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">
              Package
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
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-ivy-primary font-montserrat">
                    {formatCurrency(pkg.price)}
                </span>
                {pkg.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">
                        {formatCurrency(pkg.originalPrice)}
                    </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full ml-auto">
                <Clock className="h-3.5 w-3.5" />
                {pkg.validityDays} Days Validity
              </div>
            </div>

            <div className="prose prose-sm text-gray-600 mb-6 flex-grow">
              <p className="text-base leading-relaxed mb-4">{description}</p>
              
              {/* Highlights */}
              {allHighlights.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#BF9850]" />
                    Highlights
                  </h4>
                  <ul className="space-y-2">
                    {allHighlights.slice(0, 4).map((h: any, idx: number) => {
                      const text = getText(h.text) || getText(h.title);
                      if (!text) return null;
                      return (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-ivy-primary mt-1.5 shrink-0" />
                          <span>{text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {allBenefits.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-ivy-primary" />
                    Key Benefits
                  </h4>
                  <ul className="space-y-2">
                    {allBenefits.slice(0, 4).map((b: any, idx: number) => {
                      const text = getText(b.title) || getText(b.description) || (typeof b === 'string' ? b : '');
                      if (!text) return null;
                      return (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <Check className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                          <span>{text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <h4 className="font-bold text-gray-900 mb-3">What's Included:</h4>
              <ul className="space-y-2">
                {pkg.items?.map((item: any, idx: number) => {
                    const relationType = item.item?.relationTo;
                    const value = item.item?.value || item.item;
                    const itemName = typeof value === 'object' 
                        ? (value.name?.vi || value.name) 
                        : (relationType === 'products' ? 'Product' : 'Service');

                    return (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-ivy-primary mt-0.5 shrink-0" />
                            <span className="font-medium text-gray-900">{item.quantity}x {itemName}</span>
                        </li>
                    );
                })}
              </ul>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100">
                <PackageAddToCartButton 
                    pkg={{
                        id: pkg.id,
                        name: name || 'Package',
                        price: pkg.price,
                        image: mainImage,
                        includedItems: includedItemsForCart
                    }}
                    className="w-full"
                />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
