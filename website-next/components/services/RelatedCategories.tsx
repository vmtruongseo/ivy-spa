'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Stethoscope, Microscope, Smile, Brain, Activity, Flower2, Palette, Eye, Gift, Scissors, Zap, LucideIcon } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { ServiceCategory } from '@/types/service';

// Map icon strings to Lucide components (reused from CategoryCardOverlay)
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

interface RelatedCategoriesProps {
  categories: ServiceCategory[];
  currentCategoryId?: string;
}

export function RelatedCategories({ categories, currentCategoryId }: RelatedCategoriesProps) {
  // Filter out current category and take random 3
  const related = React.useMemo(() => {
    return categories
      .filter(c => c.id !== currentCategoryId)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  }, [categories, currentCategoryId]);

  if (related.length === 0) return null;

  return (
    <section className="py-20 bg-gradient-to-b from-spa-body to-[rgba(10,186,181,0.02)]">
      <Container>
        <div className="text-center mb-12">
          <h2 className="font-playfair text-4xl font-bold text-spa-ink mb-4">
            Khám Phá Thêm
          </h2>
          <p className="font-futura text-lg text-gray-600">
            Các dịch vụ khác có thể bạn quan tâm
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {related.map((category) => {
            const Icon = ICON_MAP[category.icon] || Sparkles;
            
            return (
              <Link 
                key={category.id}
                href={`/services/category/${category.slug || category.id}`}
                className="group flex flex-col p-8 bg-white border border-[rgba(10,186,181,0.1)] rounded-xl text-center transition-all duration-300 hover:border-spa-primary hover:-translate-y-2 hover:shadow-[0_12px_32px_rgba(10,186,181,0.15)] relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(10,186,181,0.04)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 flex flex-col items-center h-full">
                  <div className="w-16 h-16 flex items-center justify-center bg-[rgba(10,186,181,0.08)] rounded-full mb-6 transition-all duration-300 group-hover:bg-spa-primary group-hover:scale-110">
                    <Icon className="w-8 h-8 text-spa-primary transition-transform duration-300 group-hover:text-white group-hover:rotate-12" />
                  </div>

                  <h3 className="font-montserrat text-xl font-semibold text-spa-ink mb-3">
                    {category.name.vi}
                  </h3>

                  <p className="font-montserrat text-sm font-medium text-gray-500 mb-4">
                    {category.services?.length || 0} dịch vụ
                  </p>

                  <div className="mt-auto flex items-center gap-2 font-montserrat text-sm font-semibold text-spa-primary">
                    <span>Xem Thêm</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
