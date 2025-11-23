'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles, Stethoscope, Activity, Smile, Flower2, User, Heart, Palette, Eye, Gift, Droplets, Zap, LucideIcon } from 'lucide-react';
import { ServiceCategory } from '@/types/service';
import { cn } from '@/lib/utils';

import { useBooking } from '@/components/features/booking/BookingContext';

// Map icon strings to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  spa: Sparkles,
  medical_services: Stethoscope,
  healing: Activity,
  face_retouching_natural: Smile,
  self_improvement: Flower2,
  accessibility_new: User,
  hot_tub: Heart,
  brush: Palette,
  visibility: Eye,
  card_giftcard: Gift,
  soap: Droplets,
  flash_on: Zap,
};

interface CategoryCardOverlayProps {
  category: ServiceCategory;
  lang?: 'vi' | 'en';
  className?: string;
  variant?: 'grid' | 'list';
}

export function CategoryCardOverlay({ category, lang = 'vi', className, variant = 'grid' }: CategoryCardOverlayProps) {
  const { openBooking } = useBooking();
  const Icon = ICON_MAP[category.icon] || Sparkles;

  const handleBooking = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openBooking(undefined, undefined, category.id);
  };

  if (variant === 'list') {
    return (
      <Link 
        href={`/services/${category.id}`}
        className={cn("group relative w-full overflow-hidden rounded-xl shadow-lg block bg-white hover:shadow-xl transition-all duration-300", className)}
      >
        <div className="flex flex-col md:flex-row h-auto md:h-[200px]">
          {/* Image Section */}
          <div className="relative w-full md:w-1/3 h-[200px] md:h-full bg-gray-200 overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-300" />
             <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-300" />
             
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-12 h-12 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/40">
                  <Icon className="w-6 h-6 text-white" />
                </div>
             </div>
          </div>

          {/* Content Section */}
          <div className="flex-1 p-6 flex flex-col justify-center">
            <h3 className="font-playfair text-2xl font-bold text-spa-ink mb-2 group-hover:text-spa-primary transition-colors">
              {category.name[lang]}
            </h3>
            <p className="font-futura text-sm text-gray-600 line-clamp-2 mb-4">
              {category.description[lang]}
            </p>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center text-sm font-bold text-spa-primary uppercase tracking-wider">
                Xem Chi Tiết <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
              </div>
              <button
                onClick={handleBooking}
                className="px-4 py-2 bg-spa-primary text-white text-sm font-medium rounded-full hover:bg-spa-primary/90 transition-colors shadow-md z-10"
              >
                Đặt Lịch
              </button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link 
      href={`/services/${category.id}`}
      className={cn("group relative h-[350px] w-full overflow-hidden rounded-xl shadow-lg block", className)}
    >
      {/* Background Image - Use a placeholder or category image if available */}
      {/* Since categories might not have images in the current data, we might need a fallback or map based on ID */}
      <div className="absolute inset-0 h-full w-full bg-gray-200">
         {/* Ideally we should have category images. For now, let's use a gradient or pattern if no image */}
         <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-300" />
         {/* If we had an image:
         <Image
           src={category.image || '/images/placeholder-category.jpg'}
           alt={category.name[lang]}
           fill
           className="object-cover transition-transform duration-700 group-hover:scale-110"
         />
         */}
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-40" />

      {/* Content Overlay */}
      <div className="absolute bottom-0 left-0 w-full h-full flex flex-col justify-end p-6 transition-all duration-500">
        
        {/* Icon - Centered initially, moves up on hover */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 group-hover:top-12 group-hover:scale-75">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/30">
            <Icon className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Text Content - Hidden initially or at bottom, expands up */}
        <div className="transform translate-y-12 transition-transform duration-500 group-hover:translate-y-0">
          <h3 className="font-playfair text-2xl font-bold text-white text-center mb-2">
            {category.name[lang]}
          </h3>
          
          <div className="opacity-0 max-h-0 overflow-hidden transition-all duration-500 group-hover:opacity-100 group-hover:max-h-[200px]">
            <p className="font-futura text-sm text-gray-200 text-center line-clamp-3 mb-4 px-2">
              {category.description[lang]}
            </p>
            
            <div className="flex justify-center gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider hover:text-spa-primary transition-colors">
                Khám Phá <ArrowRight className="w-4 h-4" />
              </span>
              <button
                onClick={handleBooking}
                className="inline-flex items-center text-xs font-bold text-spa-primary bg-white uppercase tracking-wider px-4 py-2 rounded-full hover:bg-spa-primary hover:text-white transition-colors shadow-lg"
              >
                Đặt Lịch
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
