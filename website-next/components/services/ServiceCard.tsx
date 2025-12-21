"use client";

import Link from 'next/link';
import { Clock, ArrowRight, Calendar } from 'lucide-react';
import { Service } from '@/types/service';
import { formatCurrency, cn } from '@/lib/utils';
import { CATEGORIES } from '@/data/services';
import { getServiceImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Skeleton } from '@/components/ui/skeleton';

interface ServiceCardProps {
  service: Service;
  lang?: 'vi' | 'en';
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  currency?: string;
  locale?: string;
  variant?: 'grid' | 'list';
  quantity?: number;
  onQuantityChange?: (val: number) => void;
  hideBookingButton?: boolean;
}

import { useFinanceSettings } from '@/modules/core/hooks/useFinanceSettings';

// ... (imports)

export function ServiceCard({
  service,
  lang = 'vi',
  selectable = false,
  selected = false,
  onSelect,
  currency, // Remove default 'USD'
  locale,   // Remove default 'en-US'
  variant = 'grid',
  quantity = 0,
  onQuantityChange,
  hideBookingButton = false
}: ServiceCardProps) {
  const { openBooking } = useBooking();
  const { currencyCode, locale: financeLocale } = useFinanceSettings();

  const effectiveCurrency = currency || currencyCode || 'USD';
  const effectiveLocale = locale || financeLocale || 'en-US';

  const category = CATEGORIES.find(c => c.id === service.categoryId);
  const imageSrc = getServiceImage(service, category);

  // --- List View Variant ---
  if (variant === 'list') {
    return (
      <div
        className={cn(
          "group bg-white rounded-xl border transition-all duration-200 p-4 flex items-center justify-between gap-4",
          selected ? "border-ivy-primary bg-ivy-primary/5 ring-1 ring-ivy-primary" : "border-gray-100 hover:border-gray-300",
          "h-auto w-full"
        )}
        onClick={onSelect}
      >
        {/* Column 0: Image */}
        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100">
          <ImageWithFallback
            src={imageSrc}
            fallbackSrc={DEFAULT_IMAGES.service}
            alt={typeof service.name === 'string' ? service.name : service.name?.[lang]}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>

        {/* Column 1: Title & Category */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="font-bold text-gray-900 group-hover:text-ivy-primary truncate">
            {typeof service.name === 'string' ? service.name : service.name?.[lang]}
          </h3>
          <p className="text-xs text-gray-500 truncate">
            {(category?.name && typeof category.name === 'object' ? category.name[lang] : (category as any)?.title?.[lang] || category?.name) || (service as any).categoryName || 'Service'}
          </p>
        </div>

        {/* Column 2: Duration */}
        <div className="w-24 flex-shrink-0 text-gray-500 text-sm flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{service.duration ? `${service.duration} min` : '--'}</span>
        </div>

        {/* Column 3: Price */}
        <div className="w-24 flex-shrink-0 font-semibold text-ivy-primary text-right">
          {service.price ? formatCurrency(service.price, effectiveCurrency, effectiveLocale) : 'Contact'}
        </div>

        {/* Column 4: Quantity (Show on Hover or Selected) */}
        <div className={cn(
          "w-28 flex-shrink-0 flex items-center justify-end transition-opacity duration-200",
          (selected || quantity > 0) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          {onQuantityChange ? (
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 border border-gray-200" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onQuantityChange(Math.max(0, quantity - 1))}
                className="w-7 h-7 flex items-center justify-center rounded bg-white shadow-sm hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                disabled={quantity <= 0}
              >
                -
              </button>
              <span className="w-6 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => onQuantityChange(quantity + 1)}
                className="w-7 h-7 flex items-center justify-center rounded bg-white shadow-sm hover:bg-gray-100 text-gray-600"
              >
                +
              </button>
            </div>
          ) : (
            selectable && (
              <div className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                selected ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-300"
              )}>
                {selected && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // --- Grid View (Original) ---
  return (
    <div className={cn("group bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full", selected ? "border-ivy-primary ring-1 ring-ivy-primary" : "border-gray-100")}>
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {selectable && (
          <div className="absolute top-3 right-3 z-20">
            <input
              type="checkbox"
              className="w-5 h-5 rounded border-gray-300 text-ivy-primary focus:ring-ivy-primary cursor-pointer"
              checked={selected}
              onChange={(e) => {
                e.stopPropagation();
                onSelect?.();
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
        <ImageWithFallback
          src={imageSrc}
          fallbackSrc={DEFAULT_IMAGES.service}
          alt={service.name[lang]}
          fill
          quality={90}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {service.duration && (
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{service.duration} min</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-playfair font-bold text-lg text-gray-900 mb-2 group-hover:text-ivy-primary transition-colors line-clamp-2">
          {service.name[lang]}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">
          {service.description?.[lang]}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <div className="text-ivy-primary font-semibold">
            {service.price ? formatCurrency(service.price, effectiveCurrency, effectiveLocale) : 'Liên hệ'}
          </div>

          <div className="flex items-center gap-2">
            {!selectable && !hideBookingButton && (
              <button
                onClick={() => openBooking(undefined, service.id)}
                className="p-2 rounded-full bg-ivy-primary text-white hover:bg-ivy-primary/90 transition-colors shadow-sm"
                title="Đặt lịch ngay"
              >
                <Calendar className="w-4 h-4" />
              </button>
            )}
            <Link
              href={service.slug ? `/services/${service.slug}` : '#'}
              className={cn(
                "flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-ivy-primary transition-colors",
                !service.slug && "pointer-events-none opacity-50"
              )}
            >
              {lang === 'vi' ? 'Chi tiết' : 'Details'}
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ServiceCardSkeleton() {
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
