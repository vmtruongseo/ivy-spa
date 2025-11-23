"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Clock, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Service } from "@/types/service";

const DEFAULT_BEST_SELLERS: Service[] = [
  {
    id: "lift-tone-facial",
    categoryId: "facial",
    name: {
      en: "Lift & Tone Facial",
      vi: "Lift & Tone Facial",
    },
    duration: 90,
    price: 250,
    description: {
      en: "A non-invasive facial workout. Microcurrent lifts and tones facial muscles, while radiofrequency firms and tightens the skin.",
      vi: '"Gym" cho làn da - sử dụng dòng điện vi mô nâng cơ, kết hợp sóng RF để làm săn chắc tức thì.',
    },
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&h=800&fit=crop&q=85",
  },
  {
    id: "snow-white-facial",
    categoryId: "facial",
    name: {
      en: "Snow White Brightening Facial",
      vi: "Snow White Brightening Facial",
    },
    duration: 90,
    price: 250,
    description: {
      en: "Designed to combat dullness and uneven skin tone. Helps fade dark spots and acne marks, unveiling a brighter, more luminous complexion.",
      vi: "Chuyên biệt dành cho da xỉn màu, thâm sạm. Làm đều màu da, làm mờ đốm nâu và vết thâm mụn.",
    },
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1200&h=800&fit=crop&q=85",
  },
  {
    id: "hydrafacial",
    categoryId: "facial",
    name: {
      en: "HydraFacial",
      vi: "HydraFacial",
    },
    image:
      "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=1200&h=800&fit=crop&q=85",
    duration: 90,
    price: 250,
    description: {
      en: "A multi-step, high-performance facial using advanced Vortex technology. Gently exfoliates, extracts impurities, and delivers intense hydration.",
      vi: "Liệu trình đa bước với công nghệ Vortex hiện đại. Tẩy tế bào chết nhẹ nhàng, hút sạch bã nhờn và dưỡng ẩm sâu.",
    },
  },
  {
    id: "nano-diamond-facial",
    categoryId: "facial",
    name: {
      en: "Nano Diamond Silk Facial",
      vi: "Nano Diamond Silk Facial",
    },
    duration: 90,
    price: 250,
    description: {
      en: "Luxury meets performance. Diamond nano-particles help reconnect collagen fibers, boost cellular regeneration, and improve nutrient absorption.",
      vi: "Công nghệ kim cương nano kết hợp tinh chất sinh học giúp kết nối lại sợi collagen bị đứt gãy, kích hoạt tế bào.",
    },
    image:
      "https://images.unsplash.com/photo-1596178060810-4dd9470d40d9?w=1200&h=800&fit=crop&q=85",
  },
  {
    id: "24k-gold-facial",
    categoryId: "facial",
    name: {
      en: "24K Pure Gold Facial",
      vi: "24K Pure Gold Facial",
    },
    image:
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=1200&h=800&fit=crop&q=85",
    duration: 90,
    price: 290,
    description: {
      en: "An opulent facial experience using 24K gold to stimulate collagen, firm the skin, and deliver a radiant, 'red carpet' glow.",
      vi: "Trải nghiệm đỉnh cao của sự xa xỉ với mặt nạ vàng 24K. Kích thích sản sinh collagen, làm săn chắc da.",
    },
  },
];

interface BestSellerServicesProps {
  services?: Service[];
}

const getImageSrc = (src: string | { url: string }) => {
  if (!src) return '';
  const url = typeof src === 'string' ? src : src.url;
  if (url.startsWith('http') || url.startsWith('/')) {
    return url;
  }
  return url;
};

export default function BestSellerServices({ services = [] }: BestSellerServicesProps) {
  const displayServices = services.length > 0 ? services : DEFAULT_BEST_SELLERS;
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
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
      const scrollAmount = clientWidth / 2; // Scroll half screen width
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 300);
    }
  };

  return (
    <section className="py-24 bg-gradient-to-b from-[#FFFAFB] to-[#F8FFFE] dark:from-ivy-body-dark dark:to-[#1a1d1d] relative overflow-hidden">
      {/* Top Border Gradient */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[rgba(10,186,181,0.2)] to-transparent" />

      <div className="container mx-auto px-6 max-w-[1400px]">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-br from-[rgba(10,186,181,0.1)] to-[rgba(191,152,80,0.1)] border border-[rgba(10,186,181,0.3)] rounded-full font-montserrat text-sm font-semibold text-ivy-primary uppercase tracking-widest mb-4">
            <span className="text-ivy-gold">★</span>
            Dịch Vụ Nổi Bật
          </div>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
            Trải Nghiệm <span className="text-ivy-primary">Đẳng Cấp</span>
          </h2>
          <p className="font-futura text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Những liệu trình được yêu thích nhất tại IVY Beauty & Spa, mang lại
            hiệu quả vượt trội và sự hài lòng tuyệt đối.
          </p>
        </div>

        {/* Carousel Controls */}
        <div className="relative group">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={cn(
              "absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-20 w-12 h-12 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white disabled:opacity-0 disabled:pointer-events-none",
              canScrollLeft ? "opacity-100" : "opacity-0"
            )}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={cn(
              "absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-20 w-12 h-12 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white transition-all duration-300 hover:bg-ivy-primary hover:text-white disabled:opacity-0 disabled:pointer-events-none",
              canScrollRight ? "opacity-100" : "opacity-0"
            )}
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Carousel Track */}
          <div
            ref={carouselRef}
            onScroll={checkScroll}
            className="flex gap-6 overflow-x-auto pb-12 pt-4 px-4 -mx-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {/* Service Cards */}
            {displayServices.map((service) => (
              <motion.div
                key={service.id}
                className="min-w-[300px] md:min-w-[350px] snap-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="group h-full bg-white dark:bg-[#262929] rounded-2xl overflow-hidden border border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] shadow-[0_4px_16px_rgba(10,186,181,0.08)] hover:shadow-[0_20px_40px_rgba(10,186,181,0.15)] hover:-translate-y-2 transition-all duration-500 flex flex-col">
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={getImageSrc(service.image)}
                      alt={service.name.vi}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-ivy-ink shadow-sm">
                      ${service.price}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">
                      <Clock className="w-3 h-3" />
                      {service.duration} Phút
                    </div>

                    <h3 className="font-playfair text-xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-3 group-hover:text-ivy-primary transition-colors line-clamp-2">
                      {service.name.vi}
                    </h3>

                    <p className="font-futura text-sm text-gray-600 dark:text-gray-300 mb-6 line-clamp-3 flex-grow">
                      {service.description?.vi}
                    </p>

                    <Link
                      href={`/services/${service.id}`}
                      className="inline-flex items-center justify-center gap-2 w-full py-3 border border-ivy-primary text-ivy-primary rounded-xl font-montserrat font-semibold text-sm hover:bg-ivy-primary hover:text-white transition-all group/btn"
                    >
                      Xem Chi Tiết
                      <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
