"use client";

import React, { useState } from "react";
import { LayoutGrid, List as ListIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES as DEFAULT_CATEGORIES } from "@/data/services";
import { ServiceCategory } from "@/types/service";
import { CategoryCardOverlay } from "./CategoryCardOverlay";

interface ServiceMatrixProps {
  categories?: ServiceCategory[];
}

export default function ServiceMatrix({ categories = [] }: ServiceMatrixProps) {
  const displayCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCategories, setVisibleCategories] = useState(8);

  const handleLoadMore = () => {
    setVisibleCategories((prev) => prev + 4);
  };

  return (
    <section className="py-20 bg-white dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1200px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="text-left">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-4">
              Danh Mục Dịch Vụ
            </h2>
            <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl">
              Khám phá các liệu trình chăm sóc sắc đẹp toàn diện tại IVY
            </p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-2 rounded-md transition-all",
                viewMode === "grid"
                  ? "bg-white shadow-sm text-ivy-primary"
                  : "text-gray-500 hover:text-ivy-ink"
              )}
              aria-label="Grid View"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "p-2 rounded-md transition-all",
                viewMode === "list"
                  ? "bg-white shadow-sm text-ivy-primary"
                  : "text-gray-500 hover:text-ivy-ink"
              )}
              aria-label="List View"
            >
              <ListIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Grid/List Container */}
        <div
          className={cn(
            "grid gap-6",
            viewMode === "grid"
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
              : "grid-cols-1"
          )}
        >
          {displayCategories.slice(0, visibleCategories).map((category) => (
            <CategoryCardOverlay
              key={category.id}
              category={category}
              variant={viewMode}
            />
          ))}
        </div>

        {/* Load More */}
        {visibleCategories < displayCategories.length && (
          <div className="mt-12 text-center">
            <button
              onClick={handleLoadMore}
              className="px-8 py-3 border border-ivy-ink text-ivy-ink rounded-full hover:bg-ivy-ink hover:text-white transition-all duration-300 font-medium"
            >
              Xem Thêm Danh Mục
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
