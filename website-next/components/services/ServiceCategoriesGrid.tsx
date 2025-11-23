'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles, Stethoscope, Activity, Smile, Flower2, User, Heart, Palette, Eye, Gift, Droplets, Zap, LucideIcon } from 'lucide-react';
import { CATEGORIES } from '@/data/services';
import { ServiceCategory } from '@/types/service';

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

interface ServiceCategoriesGridProps {
  categories?: ServiceCategory[];
}

export function ServiceCategoriesGrid({ categories = CATEGORIES }: ServiceCategoriesGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => {
        const Icon = ICON_MAP[category.icon] || Sparkles;
        
        return (
          <Link 
            key={category.id} 
            href={`/services?category=${category.id}`}
            className="group relative block h-full overflow-hidden rounded-sm bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            {/* Image Background */}
            <div className="relative h-48 w-full overflow-hidden">
              <Image
                src={category.image}
                alt={category.name.vi}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-70" />
              
              {/* Icon Overlay */}
              <div className="absolute bottom-4 left-4 flex items-center gap-3 text-white">
                <div className="rounded-full bg-white/20 p-2 backdrop-blur-sm">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="mb-2 font-playfair text-xl font-bold text-spa-ink group-hover:text-spa-primary transition-colors">
                {category.name.vi}
              </h3>
              <p className="mb-4 text-sm text-gray-500 line-clamp-2 font-futura">
                {category.description.vi}
              </p>
              
              <div className="flex items-center text-sm font-medium text-spa-primary group-hover:translate-x-2 transition-transform duration-300">
                Xem chi tiết <ArrowRight className="ml-1 h-4 w-4" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
