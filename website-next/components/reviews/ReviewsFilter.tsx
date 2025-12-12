'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, RotateCcw, Camera } from 'lucide-react';

type FilterOption = {
  id: string;
  name: string;
};

type ReviewsFilterProps = {
  services: FilterOption[];
  staff: FilterOption[];
  onFilterChange: (filters: any) => void;
  className?: string;
};

export const ReviewsFilter: React.FC<ReviewsFilterProps> = ({
  services,
  staff,
  onFilterChange,
  className,
}) => {
  const [filters, setFilters] = React.useState({
    rating: null as number | null,
    service: null as string | null,
    staff: null as string | null,
    withPhotos: false,
  });

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    const newFilters = {
      rating: null,
      service: null,
      staff: null,
      withPhotos: false,
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <aside className={cn("sticky top-24 p-6 bg-background border-2 border-border rounded-2xl", className)}>
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
        <h3 className="font-montserrat font-semibold text-lg">Lọc Đánh Giá</h3>
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Đặt lại</span>
        </button>
      </div>

      {/* Rating Filter */}
      <div className="mb-6">
        <h4 className="font-montserrat font-medium mb-3">Xếp Hạng</h4>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((star) => (
            <label key={star} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  name="rating"
                  className="peer sr-only"
                  checked={filters.rating === star}
                  onChange={() => handleFilterChange('rating', star)}
                />
                <div className="w-5 h-5 border-2 border-muted-foreground rounded-full peer-checked:border-primary peer-checked:bg-primary transition-all" />
                <div className="absolute inset-0 flex items-center justify-center text-white opacity-0 peer-checked:opacity-100">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                <span className="font-medium">{star} sao</span>
                <div className="flex text-yellow-400">
                  {Array.from({ length: star }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Service Filter */}
      <div className="mb-6">
        <h4 className="font-montserrat font-medium mb-3">Dịch Vụ</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {services.map((service) => (
            <label key={service.id} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input
                  type="radio"
                  name="service"
                  className="peer sr-only"
                  checked={filters.service === service.id}
                  onChange={() => handleFilterChange('service', service.id)}
                />
                <div className="w-5 h-5 border-2 border-muted-foreground rounded-full peer-checked:border-primary peer-checked:bg-primary transition-all" />
                <div className="absolute inset-0 flex items-center justify-center text-white opacity-0 peer-checked:opacity-100">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors line-clamp-1">
                {service.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Staff Filter */}
      <div className="mb-6">
        <h4 className="font-montserrat font-medium mb-3">Chuyên Gia</h4>
        <div className="relative">
          <select
            className="w-full appearance-none bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-primary transition-colors cursor-pointer"
            value={filters.staff || ''}
            onChange={(e) => handleFilterChange('staff', e.target.value || null)}
          >
            <option value="">Tất cả chuyên gia</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* With Photos Filter */}
      <div>
        <h4 className="font-montserrat font-medium mb-3">Nội Dung</h4>
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="relative flex items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={filters.withPhotos}
              onChange={(e) => handleFilterChange('withPhotos', e.target.checked)}
            />
            <div className="w-5 h-5 border-2 border-muted-foreground rounded bg-background peer-checked:border-primary peer-checked:bg-primary transition-all" />
            <Check className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 left-0.5" />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            <Camera className="w-4 h-4" />
            <span>Có ảnh</span>
          </div>
        </label>
      </div>
    </aside>
  );
};
