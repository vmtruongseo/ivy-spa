'use client';

import React from 'react';
import { CategoryCardOverlay } from '@/components/home/CategoryCardOverlay';
import { CATEGORIES } from '@/data/services';
import { ServiceCategory } from '@/types/service';

interface ServiceCategoriesGridProps {
  categories?: ServiceCategory[];
}

export function ServiceCategoriesGrid({ categories = CATEGORIES }: ServiceCategoriesGridProps) {
  return (
    <div className="flex flex-wrap justify-center gap-8">
      {categories.map((category) => (
        <div key={category.id} className="h-[400px] w-full md:w-[calc(50%-16px)] lg:w-[calc(33.333%-22px)]">
          <CategoryCardOverlay 
            category={category}
            serviceCount={category.services?.length || 0}
          />
        </div>
      ))}
    </div>
  );
}
