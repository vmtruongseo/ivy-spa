"use client";

import Link from 'next/link';
import { Clock, ArrowRight, ShoppingBag, Sparkles, CheckCircle } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Package } from '@/src/types/package-shim';
import { PackageAddToCartButton } from './PackageAddToCartButton';
import { PackageQuickView } from './PackageQuickView';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';

interface PackageCardProps {
  pkg: Package;
  lang?: 'vi' | 'en';
}

export function PackageCard({ pkg, lang = 'vi' }: PackageCardProps) {
  // Calculate savings if originalPrice is available
  const savings = pkg.originalPrice && pkg.price 
    ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100) 
    : 0;

  // Image handling
  const getImageUrl = (media: any) => {
    if (!media) return null;
    if (typeof media === 'string') return media;
    return media.url;
  };
  
  const firstItem = pkg.items?.[0]?.item?.value || pkg.items?.[0]?.item;
  const mainImage = getImageUrl(pkg.image) || getImageUrl(firstItem?.image) || getImageUrl(firstItem?.images?.[0]?.image);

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

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-ivy-primary shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full relative">
      {/* Best Value Badge - Gold for Premium feel */}
      {savings > 15 && (
        <div className="absolute top-0 right-0 bg-[#BF9850] text-white text-xs font-bold px-3 py-1 rounded-bl-xl z-10 flex items-center gap-1 shadow-sm">
          <Sparkles className="w-3 h-3" />
          <span>SAVE {savings}%</span>
        </div>
      )}

      {/* Image Area - Tiffany Blue Tint */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-[#0ABAB5]/5 to-[#0ABAB5]/10 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
        {mainImage ? (
            <ImageWithFallback
                src={mainImage}
                fallbackSrc={DEFAULT_IMAGES.service}
                alt={typeof pkg.name === 'string' ? pkg.name : pkg.name?.[lang] || 'Package'}
                fill
                className="object-cover"
            />
        ) : (
            <Sparkles className="w-16 h-16 text-ivy-primary/20" />
        )}
        
        {/* Overlay Content */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-5">
             <h3 className="font-playfair font-bold text-xl text-white mb-1 group-hover:text-[#0ABAB5] transition-colors line-clamp-2">
              {typeof pkg.name === 'string' ? pkg.name : pkg.name?.[lang]}
            </h3>
            <div className="flex items-center gap-2 text-white/90 text-xs font-medium">
                <Clock className="w-3 h-3" />
                <span>{pkg.validityDays} Days Validity</span>
            </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-4 flex-grow">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Includes</div>
            <ul className="space-y-2.5">
                {pkg.items?.slice(0, 3).map((item: any, index: number) => {
                    // Handle polymorphic relationship (relationTo + value)
                    const relationType = item.item?.relationTo;
                    const value = item.item?.value || item.item; // Fallback if not polymorphic structure
                    
                    const itemName = typeof value === 'object' 
                        ? (value.name?.vi || value.name) 
                        : (relationType === 'products' ? 'Product' : 'Service');
                        
                    return (
                    <li key={index} className="flex items-start gap-2.5 text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                        <CheckCircle className="w-4 h-4 text-ivy-primary mt-0.5 flex-shrink-0" />
                        <span className="leading-tight">
                            <span className="font-bold text-gray-900">{item.quantity}x</span>{' '}
                            {itemName}
                        </span>
                    </li>
                    );
                })}
                {pkg.items && pkg.items.length > 3 && (
                    <li className="text-xs text-ivy-primary font-medium pl-7 pt-1">
                        + {pkg.items.length - 3} more items
                    </li>
                )}
            </ul>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <div className="flex flex-col">
             {pkg.originalPrice && (
                 <span className="text-xs text-gray-400 line-through font-medium">
                     {formatCurrency(pkg.originalPrice)}
                 </span>
             )}
             <div className="text-ivy-primary font-bold text-lg font-montserrat">
                {formatCurrency(pkg.price)}
             </div>
          </div>
          
          <div className="flex items-center gap-2">
            <PackageQuickView pkg={pkg} />
            <PackageAddToCartButton 
                pkg={{
                    id: pkg.id,
                    name: typeof pkg.name === 'string' ? pkg.name : pkg.name?.[lang] || 'Package',
                    price: pkg.price,
                    image: mainImage,
                    includedItems: includedItemsForCart
                }}
                variant="icon"
            />
            <Link 
              href={`/packages/${pkg.id}`}
              className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-ivy-primary transition-colors px-2 py-1 rounded-md hover:bg-ivy-primary/5"
            >
              {lang === 'vi' ? 'CHI TIẾT' : 'DETAILS'}
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PackageCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm h-full flex flex-col">
      <div className="relative h-48 w-full">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-2/3 mb-4" />
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <Skeleton className="h-6 w-24" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
