'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type ReviewsPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export const ReviewsPagination: React.FC<ReviewsPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const renderPageNumbers = () => {
    const pages: any[] = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => onPageChange(i)}
          className={cn(
            "min-w-[44px] h-11 px-3 rounded-xl border-2 font-montserrat font-semibold text-sm transition-all",
            currentPage === i
              ? "bg-primary border-primary text-white"
              : "bg-secondary border-border text-foreground hover:border-primary hover:text-primary"
          )}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-12 py-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-border bg-secondary font-montserrat font-semibold text-sm text-foreground hover:bg-primary hover:border-primary hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>Trước</span>
      </button>

      <div className="flex items-center gap-2">
        {renderPageNumbers()}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-border bg-secondary font-montserrat font-semibold text-sm text-foreground hover:bg-primary hover:border-primary hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        <span>Tiếp</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
