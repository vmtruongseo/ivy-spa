'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Star, ArrowRight, Eye, Calendar } from 'lucide-react';
import { Service } from '@/types/service';
import { formatCurrency, cn } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useQuickView } from '@/components/features/quickview/QuickViewContext';
import { CATEGORIES } from '@/data/services';
import { getServiceImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

interface ServiceCardOverlayProps {
  service: Service;
  lang?: 'vi' | 'en';
  className?: string;
  variant?: 'grid' | 'list';
}

export function ServiceCardOverlay({ service, lang = 'vi', className, variant = 'grid' }: ServiceCardOverlayProps) {
  const { openBooking } = useBooking();
  // We will implement useQuickView later, for now just a placeholder or optional
  const { openQuickView } = useQuickView();

  const category = CATEGORIES.find(c => c.id === service.categoryId);
  const categoryName = category ? category.name[lang] : '';

  // Image Fallback Logic: Service Image -> Category Image -> Placeholder
  const imageSrc = getServiceImage(service, category);

  if (variant === 'list') {
    return (
      <div className={cn("group/card relative w-full overflow-hidden rounded-xl shadow-lg bg-white hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row h-auto md:h-[220px]", className)}>
        {/* Image Section */}
        <div className="relative w-full md:w-1/3 h-[200px] md:h-full shrink-0">
          <ImageWithFallback
            src={imageSrc}
            fallbackSrc={DEFAULT_IMAGES.service}
            alt={service.name[lang]}
            fill
            quality={90}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover/card:scale-110"
          />
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
            {service.isBestSeller && (
              <span className="inline-flex items-center gap-1 rounded-full bg-spa-gold px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                <Star className="h-3 w-3 fill-current" />
                BEST SELLER
              </span>
            )}
            {service.discount && (
              <span className="inline-flex items-center rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                -{service.discount}%
              </span>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <div className="text-xs font-medium uppercase tracking-wider text-spa-primary/90">
                {categoryName}
              </div>
              {service.duration && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="h-3 w-3" />
                  {service.duration} phút
                </div>
              )}
            </div>
            
            <h3 className="font-playfair text-xl font-bold leading-tight mb-2 text-spa-ink group-hover/card:text-spa-primary transition-colors">
              {service.name[lang]}
            </h3>
            
            <p className="line-clamp-2 text-sm text-gray-600 font-futura mb-3">
              {service.description?.[lang]}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
            <div className="text-lg font-bold text-spa-primary">
              {service.price ? formatCurrency(service.price) : 'Liên hệ'}
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => openQuickView && openQuickView(service)}
                className="p-2 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-spa-primary transition-colors"
                title="Xem nhanh"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button 
                onClick={() => openBooking(undefined, service.id)}
                className="flex items-center gap-2 rounded-full bg-spa-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-spa-primary/90 shadow-lg shadow-spa-primary/30"
              >
                <Calendar className="h-4 w-4" />
                Đặt Lịch
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("group/card relative h-[400px] w-full overflow-hidden rounded-xl shadow-lg", className)}>
      {/* Background Image */}
      <div className="absolute inset-0 h-full w-full">
        <ImageWithFallback
          src={imageSrc}
          fallbackSrc={DEFAULT_IMAGES.service}
          alt={service.name[lang]}
          fill
          quality={90}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover/card:scale-110"
        />
        {/* Gradient Overlay - Always visible but darker at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-300 group-hover/card:opacity-60" />
      </div>

      {/* Badges */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
        {service.isBestSeller && (
          <span className="inline-flex items-center gap-1 rounded-full bg-spa-gold px-3 py-1 text-xs font-bold text-white shadow-md">
            <Star className="h-3 w-3 fill-current" />
            BEST SELLER
          </span>
        )}
        {service.discount && (
          <span className="inline-flex items-center rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white shadow-md">
            -{service.discount}%
          </span>
        )}
      </div>

      {/* Content Overlay - Glassmorphism & Expand Effect */}
      <div className="absolute bottom-0 left-0 w-full transform transition-all duration-500 ease-out translate-y-[calc(100%-100px)] group-hover/card:translate-y-0">
        <div className="flex flex-col bg-black/40 backdrop-blur-md p-6 text-white group-hover/card:bg-black/70">
          
          {/* Always Visible Part (Title & Price) */}
          <div className="mb-2">
            <div className="mb-1 text-xs font-medium uppercase tracking-wider text-spa-primary/90">
              {categoryName}
            </div>
            <h3 className="font-playfair text-xl font-bold leading-tight mb-2 line-clamp-2">
              {service.name[lang]}
            </h3>
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-spa-primary">
                {service.price ? formatCurrency(service.price) : 'Liên hệ'}
              </div>
              {service.duration && (
                <div className="flex items-center gap-1 text-xs text-gray-300">
                  <Clock className="h-3 w-3" />
                  {service.duration} phút
                </div>
              )}
            </div>
          </div>

          {/* Expanded Content (Description & Actions) */}
          <div className="mt-4 space-y-4 opacity-0 transition-opacity duration-300 delay-100 group-hover/card:opacity-100">
            <p className="line-clamp-3 text-sm text-gray-200 font-futura">
              {service.description?.[lang]}
            </p>
            
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button 
                onClick={() => openQuickView && openQuickView(service)}
                className="flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 py-2 text-sm font-medium text-white transition-colors hover:bg-white hover:text-spa-ink backdrop-blur-sm"
              >
                <Eye className="h-4 w-4" />
                Xem Nhanh
              </button>
              <button 
                onClick={() => openBooking(undefined, service.id)}
                className="flex items-center justify-center gap-2 rounded-full bg-spa-primary py-2 text-sm font-medium text-white transition-colors hover:bg-spa-primary/90 shadow-lg shadow-spa-primary/30"
              >
                <Calendar className="h-4 w-4" />
                Đặt Lịch
              </button>
            </div>
            
            <Link 
              href={`/services/${service.slug}`}
              className="block text-center text-xs text-gray-400 hover:text-white transition-colors mt-2"
            >
              Xem chi tiết dịch vụ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
