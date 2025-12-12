"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Award, ShieldCheck, Medal, HeartHandshake, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Certificate {
  id: number | string;
  title: string;
  description: string;
  year: string;
  image: string;
  icon?: any;
  badgeColor?: "default" | "gold";
  isFeatured?: boolean;
}

interface CertificatesCarouselProps {
  certificates?: Certificate[];
}

const DEFAULT_CERTIFICATES: Certificate[] = [
  {
    id: 1,
    title: "FDA Certified",
    description: "Thiết bị và quy trình được FDA (Mỹ) chứng nhận đạt chuẩn an toàn",
    year: "2024",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80",
    icon: ShieldCheck,
    badgeColor: "default"
  },
  {
    id: 2,
    title: "ISO 9001:2015",
    description: "Hệ thống quản lý chất lượng đạt tiêu chuẩn quốc tế ISO",
    year: "2023",
    image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&q=80",
    icon: Award,
    badgeColor: "default"
  },
  {
    id: 3,
    title: "Top 10 Medical Spa",
    description: "Vinh danh Top 10 Spa Thẩm Mỹ Y Khoa Uy Tín Nhất Việt Nam 2024",
    year: "2024",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=700&q=80&fit=crop",
    icon: Medal,
    badgeColor: "gold",
    isFeatured: true
  },
  {
    id: 4,
    title: "Giấy Phép Bộ Y Tế",
    description: "Cơ sở đạt chuẩn y tế, được Bộ Y Tế cấp giấy phép hoạt động",
    year: "2022",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&q=80",
    icon: FileCheck,
    badgeColor: "default"
  },
  {
    id: 5,
    title: "K-Beauty Partner",
    description: "Đối tác chính thức của các thương hiệu thẩm mỹ hàng đầu Hàn Quốc",
    year: "2023",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=80",
    icon: HeartHandshake,
    badgeColor: "default"
  }
];

export default function CertificatesCarousel({ certificates = DEFAULT_CERTIFICATES }: CertificatesCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Use the passed certificates or default
  const items = certificates.length > 0 ? certificates : DEFAULT_CERTIFICATES;

  const checkScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
      
      // Calculate active index based on scroll position
      const itemWidth = 324; // 300px width + 24px gap
      const index = Math.round(scrollLeft / itemWidth);
      setActiveIndex(index);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const { clientWidth } = carouselRef.current;
      const scrollAmount = clientWidth / 2;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 300);
    }
  };

  const scrollTo = (index: number) => {
    if (carouselRef.current) {
      const itemWidth = 324; // Approximate width + gap
      carouselRef.current.scrollTo({
        left: index * itemWidth,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 300);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-[rgba(10,186,181,0.02)] to-ivy-body dark:from-[rgba(16,200,194,0.05)] dark:to-ivy-body-dark overflow-hidden">
      <div className="container mx-auto px-6 max-w-[1280px]">
        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-4">
            Chứng Nhận & Giải Thưởng
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
            Uy Tín <span className="text-ivy-primary">Hàng Đầu</span>
          </h2>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Được công nhận bởi các tổ chức y tế và thẩm mỹ quốc tế uy tín
          </p>
        </div>

        {/* Carousel Wrapper */}
        <div className="relative px-4 md:px-12">
          {/* Navigation Arrows */}
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={cn(
              "absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white disabled:opacity-0 disabled:pointer-events-none",
              canScrollLeft ? "opacity-100" : "opacity-0"
            )}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={cn(
              "absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white disabled:opacity-0 disabled:pointer-events-none",
              canScrollRight ? "opacity-100" : "opacity-0"
            )}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Slider */}
          <div
            ref={carouselRef}
            onScroll={checkScroll}
            className="flex gap-6 overflow-x-auto pb-12 pt-4 px-4 -mx-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {items.map((cert) => (
              <div
                key={cert.id}
                className={cn(
                  "flex-none w-[300px] snap-center transition-all duration-300",
                  cert.isFeatured ? "md:w-[340px]" : ""
                )}
              >
                <div
                  className={cn(
                    "group relative h-[400px] rounded-2xl overflow-hidden bg-white dark:bg-[#262929] border transition-all duration-500 flex flex-col",
                    cert.isFeatured
                      ? "border-ivy-gold shadow-[0_12px_40px_rgba(191,152,80,0.2)] scale-105 z-10"
                      : "border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] hover:-translate-y-2 hover:shadow-xl hover:border-ivy-primary"
                  )}
                >
                  {/* Image */}
                  <div className="absolute inset-0 w-full h-full">
                    <Image
                      src={cert.image}
                      alt={cert.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110 group-hover:blur-[2px] group-hover:brightness-90"
                    />
                  </div>

                  {/* Badge */}
                  <div className="absolute top-4 right-4 z-20 transition-all duration-500 group-hover:top-6 group-hover:right-6 group-hover:scale-110">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center shadow-lg backdrop-blur-md",
                        cert.badgeColor === "gold"
                          ? "bg-gradient-to-br from-ivy-gold to-[#d4af37] text-white"
                          : "bg-white/90 text-ivy-primary"
                      )}
                    >
                      {cert.icon ? <cert.icon className="w-6 h-6" /> : <Award className="w-6 h-6" />}
                    </div>
                  </div>

                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-white/85 dark:bg-[#1a1d1d]/85 backdrop-blur-xl border-t border-white/60 p-6 transition-all duration-500 h-[110px] group-hover:h-full group-hover:bg-white/95 dark:group-hover:bg-[#1a1d1d]/95 flex flex-col justify-end group-hover:justify-center text-center group-hover:px-8">
                    <h3 className="font-montserrat text-xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-1 group-hover:mb-4 group-hover:text-2xl group-hover:text-ivy-primary transition-all">
                      {cert.title}
                    </h3>
                    
                    <div className="font-montserrat text-sm font-semibold text-gray-500 dark:text-gray-400 mb-0 group-hover:mb-6 transition-all">
                      {cert.year}
                    </div>

                    <p className="font-futura text-sm text-gray-600 dark:text-gray-300 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-[200px] transition-all duration-500 delay-100 leading-relaxed">
                      {cert.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center gap-2 mt-4">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                activeIndex === index
                  ? "w-8 bg-ivy-primary"
                  : "bg-gray-300 dark:bg-gray-600 hover:bg-ivy-primary/50"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
