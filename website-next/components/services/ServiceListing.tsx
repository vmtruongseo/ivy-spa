'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Service, Category } from '@/payload-types';
import ServiceGridCard from './ServiceGridCard';
import ServiceListCard from './ServiceListCard';
import { LayoutGrid, List, Search, ChevronDown, ChevronUp, Filter, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ServiceListingProps {
  initialServices: Service[];
  categories: Category[];
}

type ViewMode = 'grid' | 'list';

export const ServiceListing: React.FC<ServiceListingProps> = ({ initialServices, categories }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Close filter when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterExpanded(false);
      }
    };

    if (isFilterExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterExpanded]);

  const filteredServices = useMemo(() => {
    return initialServices.filter((service) => {
      // Filter by category
      const categoryMatch = activeCategory === 'all' || 
        (typeof service.category === 'object' && service.category?.id === activeCategory) ||
        (typeof service.category === 'string' && service.category === activeCategory);

      // Filter by search query
      const searchMatch = service.name.toLowerCase().includes(searchQuery.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [initialServices, activeCategory, searchQuery]);

  const activeCategoryName = activeCategory === 'all' 
    ? 'Tất cả dịch vụ' 
    : categories.find(c => c.id === activeCategory)?.name || 'Dịch vụ';

  return (
    <div className="flex flex-col gap-8">
      {/* Controls: Categories, Search, View Toggle */}
      <div className="flex flex-col gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative z-20" ref={filterRef}>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Category Filter Toggle */}
          <div className="w-full md:w-auto">
            <button
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className={cn(
                "flex items-center justify-between gap-3 px-5 py-2.5 rounded-lg border transition-all w-full md:w-[280px]",
                isFilterExpanded 
                  ? "border-ivy-primary bg-ivy-primary/5 text-ivy-primary" 
                  : "border-gray-200 hover:border-ivy-primary/50 text-ivy-ink"
              )}
            >
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <span className="font-montserrat font-semibold text-sm truncate">
                  {activeCategoryName}
                </span>
              </div>
              {isFilterExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-grow md:flex-grow-0 md:w-64">
              <input
                type="text"
                placeholder="Tìm kiếm dịch vụ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:border-ivy-primary focus:ring-1 focus:ring-ivy-primary font-futura text-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1 hidden sm:flex">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded-md transition-all",
                  viewMode === 'grid'
                    ? "bg-white text-ivy-primary shadow-sm"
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
                    ? "bg-white text-ivy-primary shadow-sm"
                    : "text-gray-500 hover:text-ivy-ink"
                )}
                aria-label="List View"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Category Grid */}
        {isFilterExpanded && (
          <div className="pt-4 border-t border-gray-100 mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {/* 'All' Option */}
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setIsFilterExpanded(false);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all hover:shadow-md text-center h-full",
                  activeCategory === 'all'
                    ? "border-ivy-primary bg-ivy-primary/5 text-ivy-primary"
                    : "border-gray-100 hover:border-ivy-primary/30 text-gray-600 hover:text-ivy-primary"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-1",
                  activeCategory === 'all' ? "bg-ivy-primary text-white" : "bg-gray-100 text-gray-500"
                )}>
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <span className="font-montserrat font-semibold text-xs">Tất cả dịch vụ</span>
              </button>

              {/* Category Items */}
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setIsFilterExpanded(false);
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all hover:shadow-md text-center h-full",
                    activeCategory === cat.id
                      ? "border-ivy-primary bg-ivy-primary/5 text-ivy-primary"
                      : "border-gray-100 hover:border-ivy-primary/30 text-gray-600 hover:text-ivy-primary"
                  )}
                >
                  <div className="relative w-10 h-10 mb-1">
                    {cat.image && typeof cat.image === 'object' && cat.image.url ? (
                      <Image 
                        src={cat.image.url} 
                        alt={cat.name}
                        fill
                        className="object-contain"
                      />
                    ) : (
                      <div className={cn(
                        "w-full h-full rounded-full flex items-center justify-center",
                        activeCategory === cat.id ? "bg-ivy-primary text-white" : "bg-gray-100 text-gray-500"
                      )}>
                        <Filter className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <span className="font-montserrat font-semibold text-xs line-clamp-2">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Services Grid/List */}
      {filteredServices.length > 0 ? (
        <div className={cn(
          "grid gap-6",
          viewMode === 'grid' 
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
            : "grid-cols-1"
        )}>
          {filteredServices.map((service) => (
            viewMode === 'grid' ? (
              <ServiceGridCard key={service.id} service={service} />
            ) : (
              <ServiceListCard key={service.id} service={service} />
            )
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="font-futura text-lg text-gray-500">Không tìm thấy dịch vụ nào phù hợp.</p>
        </div>
      )}
    </div>
  );
};

// export default ServiceListing;
