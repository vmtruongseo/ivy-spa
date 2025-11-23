'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Search, Filter, Clock, Tag, X, ChevronDown, ChevronUp, LayoutGrid, ArrowUpDown,
  Sparkles, Stethoscope, Activity, Smile, Flower2, User, Heart, Palette, Eye, Gift, Droplets, Zap, LucideIcon 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { SERVICES, CATEGORIES } from '@/data/services';
import { formatCurrency } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Service, ServiceCategory } from '@/types/service';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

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

interface ServiceSearchFilterProps {
  services?: Service[];
  categories?: ServiceCategory[];
  initialCategory?: string;
}

export function ServiceSearchFilter({ services = SERVICES, categories = CATEGORIES, initialCategory = 'all' }: ServiceSearchFilterProps) {
  const { openBooking } = useBooking();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortOption, setSortOption] = useState('default');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const filterRef = React.useRef<HTMLDivElement>(null);
  
  // Infinite scroll state
  const [visibleCount, setVisibleCount] = useState(12);
  const loadMore = () => setVisibleCount(prev => prev + 12);
  const loadMoreRef = useInfiniteScroll(loadMore);

  // Reset visible count when filters change
  React.useEffect(() => {
    setVisibleCount(12);
  }, [searchQuery, selectedCategory, sortOption]);

  // Click outside effect
  React.useEffect(() => {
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

  // Sync with initialCategory prop changes
  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  // Filter categories to only show those that have services
  const availableCategories = useMemo(() => {
    const usedCategoryIds = new Set(services.map(s => s.categoryId));
    return categories.filter(c => usedCategoryIds.has(c.id));
  }, [services, categories]);

  const filteredServices = useMemo(() => {
    let result = services.filter(service => {
      const matchesSearch = 
        service.name.vi.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.name.en.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || service.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    // Sorting logic
    switch (sortOption) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.vi.localeCompare(b.name.vi));
        break;
      default:
        break;
    }

    return result;
  }, [searchQuery, selectedCategory, services, sortOption]);

  const activeCategoryName = selectedCategory === 'all' 
    ? 'Tất cả danh mục' 
    : categories.find(c => c.id === selectedCategory)?.name.vi || 'Danh mục';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortOption('default');
  };

  const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'all' || sortOption !== 'default';

  return (
    <div className="space-y-8">
      {/* Search and Filter Controls */}
      <div className="sticky top-24 z-30 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-gray-100 transition-all duration-300" ref={filterRef}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm dịch vụ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-gray-200 focus:border-spa-primary focus:ring-spa-primary h-11"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="w-full md:w-auto flex gap-2">
            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="appearance-none h-11 pl-4 pr-10 rounded-lg border border-gray-200 bg-white text-sm font-medium text-spa-ink focus:outline-none focus:border-spa-primary focus:ring-1 focus:ring-spa-primary cursor-pointer"
              >
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
                <option value="name-asc">Tên: A-Z</option>
              </select>
              <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Filter Button */}
            <button
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className={cn(
                "flex items-center justify-between gap-3 px-5 py-2.5 rounded-lg border transition-all w-full md:w-[280px] h-11 bg-white",
                isFilterExpanded 
                  ? "border-spa-primary bg-spa-primary/5 text-spa-primary" 
                  : "border-gray-200 hover:border-spa-primary/50 text-spa-ink"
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
        </div>

        {/* Expanded Category Grid */}
        {isFilterExpanded && (
          <div className="pt-4 border-t border-gray-100 mt-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {/* All Option */}
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setIsFilterExpanded(false);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all hover:shadow-md text-center h-full min-h-[100px]",
                  selectedCategory === 'all'
                    ? "border-spa-primary bg-spa-primary/5 text-spa-primary"
                    : "border-gray-100 hover:border-spa-primary/30 text-gray-600 hover:text-spa-primary"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-1",
                  selectedCategory === 'all' ? "bg-spa-primary text-white" : "bg-gray-100 text-gray-500"
                )}>
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <span className="font-montserrat font-semibold text-xs">Tất cả danh mục</span>
              </button>

              {/* Categories */}
              {availableCategories.map((cat) => {
                const Icon = ICON_MAP[cat.icon] || Sparkles;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setIsFilterExpanded(false);
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all hover:shadow-md text-center h-full min-h-[100px]",
                      selectedCategory === cat.id
                        ? "border-spa-primary bg-spa-primary/5 text-spa-primary"
                        : "border-gray-100 hover:border-spa-primary/30 text-gray-600 hover:text-spa-primary"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center mb-1",
                      selectedCategory === cat.id ? "bg-spa-primary text-white" : "bg-gray-100 text-gray-500"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-montserrat font-semibold text-xs line-clamp-2">
                      {cat.name.vi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Filters & Results Count */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-500">
              Hiển thị {filteredServices.length} dịch vụ
            </span>
            {hasActiveFilters && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={resetFilters}
                className="text-spa-primary hover:text-spa-primary/80 hover:bg-spa-primary/10 h-8 px-2 text-xs font-medium"
              >
                <X className="h-3 w-3 mr-1" />
                Xóa bộ lọc
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.length > 0 ? (
          <>
            {filteredServices.slice(0, visibleCount).map(service => (
              <div key={service.id} className="group bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col">
                <Link href={`/services/${service.slug}`} className="block flex-grow">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={typeof service.image === 'string' ? service.image : service.image.url}
                      alt={service.name.vi}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {service.isFree && (
                      <div className="absolute top-2 right-2 bg-spa-primary text-white text-xs font-bold px-2 py-1 rounded-sm">
                        MIỄN PHÍ
                      </div>
                    )}
                  </div>
                  <div className="p-6 pb-2">
                    <div className="flex items-center gap-2 mb-2 text-xs text-gray-500 font-montserrat uppercase tracking-wider">
                      <Tag className="h-3 w-3" />
                      {categories.find(c => c.id === service.categoryId)?.name.vi || service.categoryId}
                    </div>
                    <h3 className="font-playfair text-lg font-bold text-spa-ink mb-2 group-hover:text-spa-primary transition-colors">
                      {service.name.vi}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 font-futura">
                      {service.description?.vi}
                    </p>
                  </div>
                </Link>
                  
                <div className="px-6 pb-6 mt-auto">
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      {service.duration} phút
                    </div>
                    <div className="font-montserrat font-bold text-spa-primary">
                      {service.isFree ? 'Miễn phí' : (service.price === 0 ? 'Liên hệ' : formatCurrency(service.price * 25000))}
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full mt-4 bg-white border border-spa-primary text-spa-primary hover:bg-spa-primary hover:text-white transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      openBooking(undefined, service.id);
                    }}
                  >
                    Đặt Lịch
                  </Button>
                </div>
              </div>
            ))}
            
            {/* Infinite Scroll Sentinel */}
            {visibleCount < filteredServices.length && (
              <div ref={loadMoreRef} className="col-span-full py-8 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-spa-primary"></div>
              </div>
            )}
          </>
        ) : (
          <div className="col-span-full text-center py-12 text-gray-500">
            Không tìm thấy dịch vụ nào phù hợp với từ khóa "{searchQuery}".
          </div>
        )}
      </div>
    </div>
  );
}
