'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

type ReviewsSortProps = {
  totalCount: number;
  onSortChange: (sort: string) => void;
};

export const ReviewsSort: React.FC<ReviewsSortProps> = ({
  totalCount,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-5 bg-background border-2 border-border rounded-xl mb-6 gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground font-montserrat">
          Hiển thị <strong className="text-primary font-bold">{totalCount}</strong> đánh giá
        </span>
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto">
        <label htmlFor="sortSelect" className="text-sm font-medium text-muted-foreground whitespace-nowrap">
          Sắp xếp:
        </label>
        <div className="relative w-full sm:w-48">
          <select
            id="sortSelect"
            className="w-full appearance-none bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-primary transition-colors cursor-pointer pr-10"
            onChange={(e) => onSortChange(e.target.value)}
            defaultValue="newest"
          >
            <option value="newest">Mới nhất</option>
            <option value="highest">Đánh giá cao nhất</option>
            <option value="lowest">Đánh giá thấp nhất</option>
            <option value="most-helpful">Hữu ích nhất</option>
            <option value="with-photos">Có ảnh trước</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
