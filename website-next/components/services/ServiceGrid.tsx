'use client';

import React, { useState } from 'react';
import { LayoutGrid, List as ListIcon } from 'lucide-react';
import { Service } from '@/types/service';
import { ServiceCardOverlay } from './ServiceCardOverlay';
import { ServiceCardSkeleton } from './ServiceCard';
import { cn } from '@/lib/utils';

interface ServiceGridProps {
  services: Service[];
  lang?: 'vi' | 'en';
}

export function ServiceGrid({ services, lang = 'vi' }: ServiceGridProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (services.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Chưa có dịch vụ nào trong danh mục này.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex justify-end mb-6">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              "p-2 rounded-md transition-all",
              viewMode === 'grid' 
                ? "bg-white shadow-sm text-ivy-primary" 
                : "text-gray-500 hover:text-ivy-ink"
            )}
            aria-label="Grid View"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              "p-2 rounded-md transition-all",
              viewMode === 'list' 
                ? "bg-white shadow-sm text-ivy-primary" 
                : "text-gray-500 hover:text-ivy-ink"
            )}
            aria-label="List View"
          >
            <ListIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Grid/List */}
      <div className={cn(
        "grid gap-6",
        viewMode === 'grid' 
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
          : "grid-cols-1"
      )}>
        {services.map((service) => (
          <div key={service.id} className={viewMode === 'list' ? "w-full" : ""}>
            <ServiceCardOverlay 
              service={service} 
              lang={lang} 
              variant={viewMode}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServiceGridSkeleton() {
  return (
    <div>
      <div className="flex justify-end mb-6">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg opacity-50">
          <div className="p-2 rounded-md bg-white shadow-sm">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div className="p-2">
            <ListIcon className="w-5 h-5" />
          </div>
        </div>
      </div>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ServiceCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
