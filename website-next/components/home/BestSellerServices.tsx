"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Clock, ArrowRight, Star, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Service, ServiceCategory } from "@/types/service";
import styles from './BestSellerServices.module.css';

const DEFAULT_BEST_SELLERS: Service[] = [];

interface BestSellerServicesProps {
  services?: Service[];
  categories?: ServiceCategory[];
  title?: string;
  subtitle?: string;
}

const getImageSrc = (src: string | { url: string }) => {
  if (!src) return '';
  const url = typeof src === 'string' ? src : src.url;
  if (url.startsWith('http') || url.startsWith('/')) {
    return url;
  }
  return url;
};

export default function BestSellerServices({
  services = [],
  categories = [],
  title = "Trải Nghiệm <span class=\"text-ivy-primary\">Đẳng Cấp</span>",
  subtitle = "Những liệu trình được yêu thích nhất tại IVY Beauty & Spa, mang lại hiệu quả vượt trội và sự hài lòng tuyệt đối."
}: BestSellerServicesProps) {
  // Limit to 6 items
  const displayServices = services.slice(0, 6);

  if (displayServices.length === 0) {
    return null;
  }

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const checkScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth } = carouselRef.current;
      // Calculate active index based on scroll position
      // Assuming card width + gap is roughly 320px + 24px or 420px + 24px
      // A better way is to find which element is closest to the left edge
      const cardWidth = carouselRef.current.children[0]?.clientWidth || 320;
      const gap = 24; // gap-6 is 24px
      const index = Math.round(scrollLeft / (cardWidth + gap));
      setActiveIndex(Math.min(Math.max(index, 0), displayServices.length - 1));
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [displayServices.length]);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const { clientWidth, scrollWidth, scrollLeft } = carouselRef.current;
      const cardWidth = carouselRef.current.children[0]?.clientWidth || 320;
      const gap = 24;
      const itemWidth = cardWidth + gap;

      let newScrollLeft;

      if (direction === "left") {
        if (scrollLeft <= 10) {
          // Loop to end
          newScrollLeft = scrollWidth - clientWidth;
        } else {
          newScrollLeft = scrollLeft - itemWidth;
        }
      } else {
        if (scrollLeft >= scrollWidth - clientWidth - 10) {
          // Loop to start
          newScrollLeft = 0;
        } else {
          newScrollLeft = scrollLeft + itemWidth;
        }
      }

      carouselRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });

      // Update active index after scroll (approximate)
      setTimeout(checkScroll, 300);
    }
  };

  // Handle mouse wheel for horizontal scrolling
  const handleWheel = (e: React.WheelEvent) => {
    if (carouselRef.current) {
      // If deltaX is present (trackpad), use it. Otherwise map deltaY to horizontal scroll
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

      if (Math.abs(delta) > 10) {
        carouselRef.current.scrollLeft += delta;
        // Prevent default page scroll only if we are scrolling horizontally
        // e.preventDefault(); // React synthetic events don't support preventDefault on passive listeners easily
      }
    }
  };

  const scrollToindex = (index: number) => {
    if (carouselRef.current) {
      const cardWidth = carouselRef.current.children[0]?.clientWidth || 320;
      const gap = 24;
      const itemWidth = cardWidth + gap;

      carouselRef.current.scrollTo({
        left: index * itemWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className={styles.bestSellerSection}>
      <div className="container mx-auto px-6 max-w-[1400px]">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-br from-[rgba(10,186,181,0.1)] to-[rgba(191,152,80,0.1)] border border-[rgba(10,186,181,0.3)] rounded-full font-montserrat text-sm font-semibold text-ivy-primary uppercase tracking-widest mb-4">
            <span className="text-ivy-gold">★</span>
            Dịch Vụ Nổi Bật
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4" dangerouslySetInnerHTML={{ __html: title }}>
          </h2>
          <p className="font-futura text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Carousel Controls */}
        <div className="relative group">
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-20 w-12 h-12 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-20 w-12 h-12 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Carousel Track */}
          <div
            ref={carouselRef}
            onScroll={checkScroll}
            onWheel={handleWheel}
            className="flex gap-6 overflow-x-auto pb-12 pt-4 px-4 -mx-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {/* Service Cards */}
            {displayServices.map((service) => (
              <motion.div
                key={service.id}
                className="min-w-[320px] md:min-w-[420px] snap-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className={styles.bestSellerCard}>
                  {/* Ribbon */}
                  <div className={styles.bestSellerRibbon}>
                    <Star className="w-3 h-3 fill-current" />
                    Best Seller
                  </div>

                  {/* Image */}
                  <div className={styles.cardImageWrapper}>
                    <Image
                      src={getImageSrc(service.image)}
                      alt={service.name.vi}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className={styles.cardContent}>
                    <div className={styles.cardCategory}>
                      <Sparkles className="w-4 h-4" />
                      {categories.find(c => c.id === service.categoryId)?.name.vi || 'Dịch Vụ'}
                    </div>

                    <h3 className={styles.cardTitle}>
                      {service.name.vi}
                    </h3>

                    <p className={styles.cardDescription}>
                      {service.description?.vi}
                    </p>

                    <div className={styles.cardMeta}>
                      <div className={styles.cardDuration}>
                        <Clock className="w-4 h-4 text-ivy-primary" />
                        {service.duration} Phút
                      </div>
                      <div className={styles.cardPrice}>
                        ${service.price}
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <Link
                        href={`/services/${service.slug || service.id}`}
                        className={`${styles.btn} ${styles.btnSecondary}`}
                      >
                        Xem Chi Tiết
                      </Link>
                      <Link
                        href={`/booking?service=${service.id}`}
                        className={`${styles.btn} ${styles.btnPrimary}`}
                      >
                        Đặt Lịch
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Indicators */}
          <div className="flex justify-center gap-2 mt-4">
            {displayServices.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollToindex(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  activeIndex === index
                    ? "w-8 bg-ivy-primary"
                    : "bg-gray-300 hover:bg-ivy-primary/50"
                )}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
