'use client';

import React, { useState, useMemo } from 'react';
import {
  Check, Clock, ChevronDown, ChevronUp, Search, Filter, ArrowUpDown,
  Sparkles, Stethoscope, HeartPulse, Smile, Zap, Brush, Eye, Brain, Flower2
} from 'lucide-react';
import { SERVICES, CATEGORIES } from '@/data/services';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useCurrency } from '@/components/features/finance/CurrencyContext';
import { Service, ServiceCategory } from '@/types/service';
import { cn } from '@/lib/utils';

interface PricingTableProps {
  services?: Service[];
  categories?: ServiceCategory[];
}

type SortOrder = 'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';

const getCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case 'spa': return <Flower2 className="w-6 h-6 text-ivy-primary" />;
    case 'medical_services': return <Stethoscope className="w-6 h-6 text-ivy-primary" />;
    case 'healing': return <HeartPulse className="w-6 h-6 text-ivy-primary" />;
    case 'face': return <Smile className="w-6 h-6 text-ivy-primary" />;
    case 'self_improvement': return <Zap className="w-6 h-6 text-ivy-primary" />;
    case 'brush': return <Brush className="w-6 h-6 text-ivy-primary" />;
    case 'visibility': return <Eye className="w-6 h-6 text-ivy-primary" />;
    case 'psychology': return <Brain className="w-6 h-6 text-ivy-primary" />;
    default: return <Sparkles className="w-6 h-6 text-ivy-primary" />;
  }
};

export function PricingTable({ services = SERVICES, categories = CATEGORIES }: PricingTableProps) {
  const { openBooking } = useBooking();
  const { format } = useCurrency();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(categories.map(c => c.id));
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const expandAll = () => setExpandedCategories(categories.map(c => c.id));
  const collapseAll = () => setExpandedCategories([]);

  // Filter and Sort Logic
  const processedCategories = useMemo(() => {
    return categories.map(category => {
      let categoryServices = services.filter(s => s.categoryId === category.id);

      // Filter by search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        categoryServices = categoryServices.filter(s =>
          s.name.vi.toLowerCase().includes(term) ||
          s.description?.vi.toLowerCase().includes(term)
        );
      }

      // Sort services
      if (sortOrder !== 'default') {
        categoryServices = [...categoryServices].sort((a, b) => {
          switch (sortOrder) {
            case 'price-asc':
              return (a.price || 0) - (b.price || 0);
            case 'price-desc':
              return (b.price || 0) - (a.price || 0);
            case 'name-asc':
              return a.name.vi.localeCompare(b.name.vi);
            case 'name-desc':
              return b.name.vi.localeCompare(a.name.vi);
            default:
              return 0;
          }
        });
      }

      return {
        ...category,
        services: categoryServices
      };
    }).filter(cat => cat.services.length > 0); // Hide empty categories
  }, [categories, services, searchTerm, sortOrder]);

  return (
    <div className="space-y-8">
      {/* Control Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-30 z-10">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Tìm kiếm dịch vụ..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <div className="flex items-center gap-2 border-r border-gray-200 pr-4 mr-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={expandAll}
              className="text-gray-500 hover:text-ivy-primary whitespace-nowrap"
            >
              Mở tất cả
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={collapseAll}
              className="text-gray-500 hover:text-ivy-primary whitespace-nowrap"
            >
              Đóng tất cả
            </Button>
          </div>

          <select
            className="text-sm border-gray-200 rounded-md focus:ring-ivy-primary focus:border-ivy-primary"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
          >
            <option value="default">Mặc định</option>
            <option value="price-asc">Giá: Thấp đến Cao</option>
            <option value="price-desc">Giá: Cao đến Thấp</option>
            <option value="name-asc">Tên: A-Z</option>
            <option value="name-desc">Tên: Z-A</option>
          </select>
        </div>
      </div>

      {/* Categories List */}
      <div className="space-y-6">
        {processedCategories.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không tìm thấy dịch vụ nào phù hợp với từ khóa "{searchTerm}"
          </div>
        ) : (
          processedCategories.map(category => {
            const isExpanded = expandedCategories.includes(category.id);

            return (
              <div key={category.id} className="bg-white rounded-sm border border-gray-100 overflow-hidden shadow-sm transition-all duration-300">
                <div
                  className="bg-gray-50 p-4 md:p-6 border-b border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => toggleCategory(category.id)}
                >
                  {/* Mobile & Desktop Layout */}
                  <div className="flex items-start md:items-center justify-between gap-3">
                    {/* Left: Icon + Title + Badge */}
                    <div className="flex items-start md:items-center gap-3 flex-1 min-w-0">
                      <div className="shrink-0 mt-1 md:mt-0">
                        {getCategoryIcon(category.icon)}
                      </div>
                      <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3 min-w-0">
                        <h3 className="font-playfair text-lg md:text-2xl font-bold text-ivy-ink truncate">
                          {category.name.vi || 'Danh mục dịch vụ'}
                        </h3>
                        <span className="text-xs md:text-sm text-gray-500 font-futura bg-white px-2 py-0.5 md:px-3 md:py-1 rounded-full border border-gray-200 whitespace-nowrap w-fit">
                          {category.services.length} dịch vụ
                        </span>
                      </div>
                    </div>

                    {/* Right: Chevron */}
                    <div className="shrink-0 flex items-center">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Description - Only on larger screens */}
                  {category.description?.vi && (
                    <p className="hidden lg:block text-sm text-gray-500 font-futura mt-3 pl-9 line-clamp-2">
                      {category.description.vi}
                    </p>
                  )}
                </div>

                <div className={cn(
                  "divide-y divide-gray-100 transition-all duration-300 ease-in-out",
                  isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0 overflow-hidden"
                )}>
                  {category.services.map(service => {
                    const imageUrl = typeof service.image === 'string'
                      ? service.image
                      : service.image?.url || '/images/placeholder-service.svg';

                    return (
                      <div key={service.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row gap-6">
                        {/* Service Image */}
                        <div className="w-full md:w-32 h-24 relative rounded-md overflow-hidden shrink-0">
                          <ImageWithFallback
                            src={imageUrl}
                            fallbackSrc="/images/placeholder-service.svg"
                            alt={service.name.vi}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="font-montserrat font-semibold text-ivy-ink text-lg">
                                {service.name.vi || 'Dịch vụ chưa đặt tên'}
                              </h4>
                              {service.isFree && (
                                <span className="bg-ivy-primary/10 text-ivy-primary text-xs font-bold px-2 py-0.5 rounded-full">
                                  MIỄN PHÍ
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 font-futura max-w-2xl mb-2">
                              {service.description?.vi || 'Đang cập nhật mô tả...'}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {service.duration} phút
                              </span>
                              {service.categoryId && (
                                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                  {categories.find(c => c.id === service.categoryId)?.name.vi || 'Khác'}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-6 md:w-auto w-full justify-between md:justify-end">
                            <div className="text-right min-w-[120px]">
                              <div className="font-playfair font-bold text-xl text-ivy-primary">
                                {service.price === 0 ? 'Liên hệ' : format(service.price)}
                              </div>
                            </div>                            <Button
                              size="sm"
                              className="bg-white border border-ivy-ink text-ivy-ink hover:bg-ivy-ink hover:text-white transition-colors hidden md:flex"
                              onClick={() => openBooking(undefined, service.id)}
                            >
                              Đặt Lịch
                            </Button>
                          </div>

                          <Button
                            className="w-full md:hidden bg-white border border-ivy-ink text-ivy-ink hover:bg-ivy-ink hover:text-white transition-colors mt-2"
                            onClick={() => openBooking(undefined, service.id)}
                          >
                            Đặt Lịch
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
