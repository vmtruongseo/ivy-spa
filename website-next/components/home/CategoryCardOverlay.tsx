"use client";

import React from 'react';
import Link from 'next/link';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import {
  ArrowRight,
  ChevronRight,
  Sparkles,
  Stethoscope,
  Microscope,
  Smile,
  Brain,
  Activity,
  Flower2,
  Palette,
  Eye,
  Gift,
  Scissors,
  Zap,
  Clock,
  LucideIcon
} from 'lucide-react';
import { ServiceCategory } from '@/types/service';
import { cn, formatCurrency } from '@/lib/utils';
import { useCurrency } from '@/components/features/finance/CurrencyContext';

// Map icon strings to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  spa: Sparkles,
  medical_services: Stethoscope,
  biotech: Microscope,
  face_retouching_natural: Smile,
  psychology_alt: Brain,
  fitness_center: Activity,
  self_improvement: Flower2,
  brush: Palette,
  remove_red_eye: Eye,
  card_giftcard: Gift,
  content_cut: Scissors,
  flash_on: Zap,
};

interface CategoryCardOverlayProps {
  category: ServiceCategory;
  serviceCount?: number;
  aspectRatio?: string;
}

export function CategoryCardOverlay({
  category,
  serviceCount = 0,
  aspectRatio = '3/4'
}: CategoryCardOverlayProps) {
  const { format } = useCurrency();
  const Icon = ICON_MAP[category.icon] || Sparkles;

  const categoryUrl = `/services/category/${category.slug || category.id}`;

  // Determine badge text based on category properties or random logic for demo
  const showBadge = true;
  const badgeText = "Featured";

  // Map aspect ratio string to Tailwind classes
  const aspectClass = {
    '1/1': 'aspect-square',
    '4/3': 'aspect-[4/3]',
    '3/4': 'aspect-[3/4]',
    '16/9': 'aspect-video',
  }[aspectRatio] || 'aspect-[3/4]';

  return (
    <div className={cn(
      "group/card relative w-full overflow-hidden rounded-xl shadow-lg cursor-pointer bg-white",
      aspectClass
    )}>
      {/* Main Link covering the card (background only) */}
      <Link
        href={categoryUrl}
        className="absolute inset-0 z-10"
        aria-label={`Xem danh mục ${category.name.vi}`}
      />

      {/* Background Image */}
      <div className="absolute inset-0 h-full w-full">
        <ImageWithFallback
          src={category.image || '/images/placeholder-category.svg'}
          fallbackSrc="/images/placeholder-category.svg"
          alt={category.name.vi}
          fill
          className="object-cover transition-transform duration-700 group-hover/card:scale-110"
        />
        {/* Gradient Overlay - Subtle dark gradient for image contrast when not covered */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-0" />
      </div>

      {/* Feature Badge */}
      {showBadge && (
        <div className="absolute top-4 left-4 z-20 bg-ivy-gold text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
          {badgeText}
        </div>
      )}

      {/* Content Overlay - White Glassmorphism & Expand Effect */}
      <div className="absolute inset-0 w-full h-full transform transition-transform duration-[700ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] translate-y-[calc(100%-100px)] group-hover/card:translate-y-0 z-20 pointer-events-none">
        <div
          className="flex flex-col h-full p-6 text-ivy-ink pointer-events-auto"
          style={{
            background: 'rgba(255, 250, 251, 0.75)',
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          }}
        >
          {/* Always Visible Part (Icon & Title) */}
          <div className="shrink-0 flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-playfair text-xl font-bold leading-tight group-hover/card:text-2xl transition-all duration-300 text-ivy-ink">
              {category.name.vi}
            </h3>
          </div>

          {/* Expanded Content */}
          <div className="mt-4 opacity-0 transition-opacity duration-300 delay-100 group-hover/card:opacity-100 flex flex-col h-full overflow-hidden">
            <p className="line-clamp-2 text-sm text-gray-600 font-futura mb-4 shrink-0">
              {category.description.vi}
            </p>

            {/* Service List on Hover */}
            {category.services && category.services.length > 0 && (
              <div className="flex-1 overflow-y-auto pr-2 space-y-2 mb-4 scrollbar-thin scrollbar-thumb-gray-300">
                {category.services.slice(0, 5).map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug || service.id}`}
                    className="group/item flex items-center justify-between w-full gap-2 p-2 rounded-lg hover:bg-white/50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChevronRight className="w-4 h-4 text-ivy-primary flex-shrink-0" />
                      <span className="truncate font-medium text-sm text-ivy-ink group-hover/item:text-ivy-primary transition-colors">
                        {service.name.vi}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 shrink-0">
                      {service.price !== undefined && (
                        <span className="font-montserrat font-semibold text-ivy-primary">
                          {service.price === 0 ? 'Liên hệ' : formatCurrency(service.price)}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
                {category.services.length > 5 && (
                  <div className="text-xs text-center text-gray-500 italic pt-1">
                    +{category.services.length - 5} dịch vụ khác
                  </div>
                )}
              </div>
            )}

            <div className="mt-auto pt-2">
              <Link
                href={categoryUrl}
                className="flex items-center justify-center gap-2 rounded-full bg-ivy-primary py-2.5 text-sm font-medium text-white transition-colors hover:bg-ivy-primary/90 shadow-lg shadow-ivy-primary/30 w-full"
              >
                Xem Chi Tiết
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
