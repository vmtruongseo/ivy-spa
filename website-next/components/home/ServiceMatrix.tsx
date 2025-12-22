"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { CATEGORIES as DEFAULT_CATEGORIES } from "@/data/services";
import { ServiceCategory } from "@/types/service";
import { CategoryCardOverlay } from "./CategoryCardOverlay";

interface ServiceMatrixProps {
  categories?: ServiceCategory[];
  imageAspectRatio?: string;
}

const SERVICE_COUNTS: Record<string, number> = {
  "facial": 9,
  "medical-treatment": 6,
  "advanced-treatment": 10,
  "anti-aging": 7,
  "head-spa": 3,
  "body-treatment": 5,
  "massage": 3,
  "pmu": 9,
  "lashes": 7,
  "packages": 4,
  "waxing": 6,
  "laser-hair-removal": 6
};

export default function ServiceMatrix({ categories = [], imageAspectRatio }: ServiceMatrixProps) {
  const [showAll, setShowAll] = useState(false);

  const sortedCategories = useMemo(() => {
    // 1. Try to use provided categories
    let cats = categories;
    let validCats: ServiceCategory[] = [];

    // If categories are provided, filter them to ensure they have services
    if (cats.length > 0) {
      validCats = cats.filter(c => c.services && c.services.length > 0);
    }

    // 2. Fallback to DEFAULT_CATEGORIES if provided categories are empty or invalid (no services)
    if (validCats.length === 0) {
      cats = DEFAULT_CATEGORIES;
      validCats = [...cats]; // Use default categories as-is
    }

    // Sort: Featured first, then by order (asc)
    return [...validCats].sort((a, b) => {
      // 1. Featured first
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;

      // 2. Then by Order
      return (a.order || 999) - (b.order || 999);
    });
  }, [categories]);

  const visibleCategories = showAll ? sortedCategories : sortedCategories.slice(0, 6);
  const hasMore = sortedCategories.length > 6;

  // Infinite scroll trigger
  const loadMoreRef = useRef(null);
  const isInView = useInView(loadMoreRef, { margin: "100px" });

  useEffect(() => {
    if (isInView && hasMore && !showAll) {
      setShowAll(true);
    }
  }, [isInView, hasMore, showAll]);

  return (
    <section className="py-20 bg-white dark:bg-ivy-body-dark overflow-hidden">
      <div className="w-full px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-block px-4 py-1.5 bg-[rgba(10,186,181,0.1)] text-ivy-primary rounded-full font-montserrat text-xs font-semibold uppercase tracking-widest mb-4">
            Khám Phá Dịch Vụ
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-4">
            Danh Mục <span className="text-ivy-primary">Dịch Vụ</span>
          </h2>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            12 danh mục dịch vụ làm đẹp toàn diện với 60+ dịch vụ chuyên sâu,
            đáp ứng mọi nhu cầu chăm sóc sắc đẹp của bạn.
          </p>
          <div className="mt-8">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-ivy-primary text-white font-montserrat font-semibold rounded-lg shadow-[0_4px_16px_rgba(10,186,181,0.2)] hover:bg-[#088C88] hover:shadow-[0_6px_24px_rgba(10,186,181,0.3)] hover:-translate-y-0.5 transition-all duration-300"
            >
              Xem Bảng Giá Đầy Đủ
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>

        {/* Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {visibleCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <CategoryCardOverlay
                category={category}
                serviceCount={category.services?.length || SERVICE_COUNTS[category.id] || 5}
                aspectRatio={imageAspectRatio}
              />
            </motion.div>
          ))}
        </div>

        {/* Load More Trigger (Invisible Sentinel) */}
        {hasMore && !showAll && (
          <div ref={loadMoreRef} className="h-20 w-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ivy-primary"></div>
          </div>
        )}
      </div>
    </section>
  );
}
