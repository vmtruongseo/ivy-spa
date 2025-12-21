'use client';

import React from 'react';
import Image from 'next/image';
import { Clock, Minus, Plus, Check } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import { Badge } from '@/components/ui/badge';

export interface ServiceListItemProps {
    service: {
        id: string;
        name: string | { vi: string; en: string };
        duration?: number;
        price?: number;
        image?: string | { url?: string };
        category?: {
            id: string;
            name?: string | { vi: string; en: string };
            title?: string;
        };
        categoryName?: string;
        isFree?: boolean;
        isBestSeller?: boolean;
        isPopular?: boolean;
        isNew?: boolean;
        hasGift?: boolean;
    };
    selected?: boolean;
    quantity?: number;
    currency?: string;
    lang?: 'vi' | 'en';
    showImage?: boolean;
    showQuantity?: boolean;
    compact?: boolean;
    onToggle?: (id: string) => void;
    onQuantityChange?: (id: string, qty: number) => void;
}

export function ServiceListItem({
    service,
    selected = false,
    quantity = 1,
    currency = 'VND',
    lang = 'vi',
    showImage = true,
    showQuantity = false,
    compact = false,
    onToggle,
    onQuantityChange,
}: ServiceListItemProps) {
    // Handle localized name
    const name = typeof service.name === 'object' ? service.name[lang] : service.name;

    // Handle category name
    let categoryName = service.categoryName || '';
    if (!categoryName && service.category) {
        const cat = service.category;
        if (cat.title) {
            categoryName = cat.title;
        } else if (cat.name) {
            categoryName = typeof cat.name === 'object' ? cat.name[lang] : cat.name;
        }
    }

    // Handle image URL
    const imageUrl =
        (typeof service.image === 'string' ? service.image : service.image?.url) ||
        DEFAULT_IMAGES.service;

    const handleClick = () => {
        if (onToggle) {
            onToggle(service.id);
        }
    };

    const handleQuantityDecrease = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onQuantityChange && quantity > 0) {
            onQuantityChange(service.id, quantity - 1);
        }
    };

    const handleQuantityIncrease = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onQuantityChange) {
            onQuantityChange(service.id, quantity + 1);
        }
    };

    return (
        <div
            onClick={handleClick}
            className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer group",
                compact ? "p-2" : "p-3",
                selected
                    ? "border-ivy-primary bg-ivy-primary/5 shadow-sm"
                    : "border-gray-100 bg-white hover:border-ivy-primary/30 hover:shadow-md"
            )}
        >
            {/* Image (optional) */}
            {showImage && (
                <div className={cn(
                    "relative rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100",
                    compact ? "w-10 h-10" : "w-14 h-14"
                )}>
                    <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        className="object-cover"
                        onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            if (target.src.includes(DEFAULT_IMAGES.service)) return;
                            target.src = DEFAULT_IMAGES.service;
                            target.srcset = DEFAULT_IMAGES.service;
                        }}
                    />
                </div>
            )}

            {/* Title & Category (Column 1) */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <h4 className={cn(
                        "font-medium truncate",
                        compact ? "text-sm" : "text-base",
                        selected ? "text-ivy-primary" : "text-gray-900"
                    )}>
                        {name}
                    </h4>

                    {/* Badges */}
                    {service.isBestSeller && (
                        <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-[10px] px-1.5 h-5 border-amber-200">
                            Best Seller
                        </Badge>
                    )}
                    {service.isPopular && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-[10px] px-1.5 h-5 border-blue-200">
                            Hot
                        </Badge>
                    )}
                    {service.isNew && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] px-1.5 h-5 border-green-200">
                            Mới
                        </Badge>
                    )}
                </div>

                {categoryName && (
                    <span className="text-xs text-gray-400 truncate block mt-0.5">
                        {categoryName}
                    </span>
                )}
            </div>

            {/* Duration (Column 2) */}
            {service.duration && (
                <div className="flex items-center gap-1 text-sm text-gray-500 shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{service.duration} {lang === 'vi' ? 'phút' : 'min'}</span>
                </div>
            )}

            {/* Price (Column 3) */}
            <div className="font-bold text-ivy-primary shrink-0 text-sm">
                {service.isFree ? (lang === 'vi' ? 'Miễn phí' : 'Free') : formatCurrency(service.price || 0, currency)}
            </div>

            {/* Quantity Selector (Column 4) - Optional */}
            {showQuantity && onQuantityChange && (
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        onClick={handleQuantityDecrease}
                        disabled={quantity <= 0}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 hover:border-ivy-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center font-medium text-sm">{quantity}</span>
                    <button
                        onClick={handleQuantityIncrease}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 hover:border-ivy-primary transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* Selection Indicator (if no quantity selector) */}
            {!showQuantity && selected && (
                <div className="w-6 h-6 rounded-full bg-ivy-primary text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                </div>
            )}
        </div>
    );
}

export default ServiceListItem;
