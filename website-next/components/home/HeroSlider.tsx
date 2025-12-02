"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Calendar, 
  Compass, 
  Tag, 
  Zap, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Award, 
  Users, 
  Heart 
} from 'lucide-react';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useLanguage } from '@/components/features/language/LanguageContext';

// Slide Data Interface
interface SlideData {
  id: number;
  type: 'image' | 'video';
  src: string;
  alt: string;
  title: React.ReactNode;
  description: string;
  primaryAction: {
    label: string;
    icon: React.ReactNode;
    type: 'link' | 'button';
    href?: string;
    action?: 'booking';
  };
  secondaryAction: {
    label: string;
    icon?: React.ReactNode;
    type: 'link' | 'button';
    href?: string;
    action?: 'booking';
  };
  badges?: {
    icon: React.ReactNode;
    label: string;
    gold?: boolean;
  }[];
}

interface HeroSliderProps {
  initialSlides?: SlideData[];
}

const DEFAULT_SLIDES: SlideData[] = [
    {
      id: 1,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
      alt: 'IVY Beauty & Spa - Canada Premier Medical Esthetics',
      title: (
        <>
          IVY Beauty & Spa<br />
          <span className="text-[var(--ivy-hero-highlight)] block mt-2">Expert Care. Proven Results</span>
        </>
      ),
      description: 'Canada Premier Medical Esthetics & Beauty Destination',
      primaryAction: {
        label: 'Đặt Lịch Ngay',
        icon: <Calendar className="w-5 h-5" />,
        type: 'button',
        action: 'booking'
      },
      secondaryAction: {
        label: 'Khám Phá Dịch Vụ',
        icon: <Compass className="w-5 h-5" />,
        type: 'link',
        href: '/services'
      }
    },
    {
      id: 2,
      type: 'video',
      src: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
      alt: 'Ưu đãi chào hè 2025 - Giảm đến 40%',
      title: (
        <>
          Chào Hè 2025<br />
          <span className="text-[var(--ivy-hero-highlight)] block mt-2">Giảm đến 40%</span>
        </>
      ),
      description: 'Combo trị mụn + trẻ hóa da toàn diện. Ưu đãi có hạn, áp dụng đến 30/06/2025',
      primaryAction: {
        label: 'Xem Ưu Đãi',
        icon: <Tag className="w-5 h-5" />,
        type: 'link',
        href: '/promotions'
      },
      secondaryAction: {
        label: 'Đăng Ký Ngay',
        type: 'button',
        action: 'booking'
      }
    },
    {
      id: 3,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
      alt: 'Công nghệ thẩm mỹ tiên tiến - Pico Laser, HIFU, Thermage',
      title: (
        <>
          Công Nghệ<br />
          <span className="text-[var(--ivy-hero-highlight)] block mt-2">Thế Hệ Mới</span>
        </>
      ),
      description: 'Pico Laser, HIFU, Thermage - Máy móc hiện đại nhập khẩu chính hãng, mang lại hiệu quả tối ưu và an toàn tuyệt đối',
      primaryAction: {
        label: 'Tìm Hiểu Thêm',
        icon: <Zap className="w-5 h-5" />,
        type: 'link',
        href: '/about#technology'
      },
      secondaryAction: {
        label: 'Tư Vấn Miễn Phí',
        type: 'button',
        action: 'booking'
      }
    },
    {
      id: 4,
      type: 'video',
      src: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
      alt: 'Khách hàng tin tưởng - 10,000+ review 5 sao',
      title: (
        <>
          Hàng Ngàn<br />
          <span className="text-[var(--ivy-hero-highlight)] block mt-2">Khách Hàng Tin Yêu</span>
        </>
      ),
      description: 'Hơn 10,000 khách hàng đã trải nghiệm và hài lòng với dịch vụ tại IVY Beauty & Spa',
      primaryAction: {
        label: 'Xem Review',
        icon: <Star className="w-5 h-5" />,
        type: 'link',
        href: '/reviews'
      },
      secondaryAction: {
        label: 'Đặt Lịch Ngay',
        type: 'button',
        action: 'booking'
      }
    }
];

const HeroSlider = ({ initialSlides }: HeroSliderProps): React.JSX.Element => {
  const { openBooking } = useBooking();
  const { t, language } = useLanguage();
  const slides = (initialSlides && initialSlides.length > 0) ? initialSlides : DEFAULT_SLIDES;

  const [currentSlide, setCurrentSlide] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const autoplayRef = useRef<NodeJS.Timeout | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const lastScrollTime = useRef(0);

  // Configuration
  const CONFIG = {
    autoplayDelay: 5000,
    transitionDuration: 800,
    totalSlides: slides.length,
    scrollCooldown: 1000 // ms between scroll-triggered slides
  };



  // Navigation Functions
  const goToSlide = useCallback((slideNumber: number) => {
    if (isTransitioning || slideNumber === currentSlide) return;
    
    setIsTransitioning(true);
    setCurrentSlide(slideNumber);
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, CONFIG.transitionDuration);
  }, [currentSlide, isTransitioning, CONFIG.transitionDuration]);

  const nextSlide = useCallback(() => {
    const next = currentSlide >= CONFIG.totalSlides ? 1 : currentSlide + 1;
    goToSlide(next);
  }, [currentSlide, CONFIG.totalSlides, goToSlide]);

  const prevSlide = useCallback(() => {
    const prev = currentSlide <= 1 ? CONFIG.totalSlides : currentSlide - 1;
    goToSlide(prev);
  }, [currentSlide, CONFIG.totalSlides, goToSlide]);

  // Handle scroll/wheel navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      const isScrollingDown = e.deltaY > 0;
      const isScrollingUp = e.deltaY < 0;

      // Check boundaries
      const isAtLastSlide = currentSlide === CONFIG.totalSlides;
      const isAtFirstSlide = currentSlide === 1;

      // If we are at the last slide and scrolling down, let the page scroll naturally
      if (isAtLastSlide && isScrollingDown) return;

      // If we are at the first slide and scrolling up, let the page scroll naturally (if not at top)
      if (isAtFirstSlide && isScrollingUp) return;

      // Otherwise, prevent default scroll and change slide
      e.preventDefault();

      if (now - lastScrollTime.current < CONFIG.scrollCooldown) return;

      // Only trigger if scrolling significantly
      if (Math.abs(e.deltaY) > 20) { // Reduced threshold for better sensitivity
        if (isScrollingDown) {
          goToSlide(currentSlide + 1);
        } else {
          goToSlide(currentSlide - 1);
        }
        lastScrollTime.current = now;
      }
    };

    const sliderElement = sliderRef.current;
    if (sliderElement) {
      // passive: false is required to use preventDefault()
      sliderElement.addEventListener('wheel', handleWheel, { passive: false });
    }
    
    return () => {
      if (sliderElement) {
        sliderElement.removeEventListener('wheel', handleWheel);
      }
    };
  }, [currentSlide, isTransitioning, CONFIG.totalSlides, CONFIG.scrollCooldown, goToSlide]);

  // Autoplay Logic
  const startAutoplay = useCallback(() => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    autoplayRef.current = setInterval(nextSlide, CONFIG.autoplayDelay);
  }, [nextSlide, CONFIG.autoplayDelay]);

  const stopAutoplay = useCallback(() => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const resetAutoplay = useCallback(() => {
    stopAutoplay();
    startAutoplay();
  }, [stopAutoplay, startAutoplay]);

  // Effects
  useEffect(() => {
    startAutoplay();
    return () => stopAutoplay();
  }, [startAutoplay, stopAutoplay]);

  // Handle wheel navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      // @ts-ignore - CONFIG is defined above
      if (now - lastScrollTime.current < 1000) return;

      if (Math.abs(e.deltaY) > 50) {
        if (e.deltaY > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
        lastScrollTime.current = now;
        resetAutoplay();
      }
    };

    const sliderElement = sliderRef.current;
    if (sliderElement) {
      sliderElement.addEventListener('wheel', handleWheel, { passive: true });
    }
    
    return () => {
      if (sliderElement) {
        sliderElement.removeEventListener('wheel', handleWheel);
      }
    };
  }, [nextSlide, prevSlide, resetAutoplay]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
        resetAutoplay();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
        resetAutoplay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevSlide, nextSlide, resetAutoplay]);

  // Touch Swipe Logic
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].screenX;
    const diff = touchStartX.current - touchEndX.current;
    
    if (Math.abs(diff) > 50) { // Threshold
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
      resetAutoplay();
    }
  };

  return (
    <section 
      ref={sliderRef}
      className="relative w-full h-screen min-h-[600px] overflow-hidden bg-gray-900"
      onMouseEnter={stopAutoplay}
      onMouseLeave={startAutoplay}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides */}
      {slides.map((slide) => (
        <div
          key={slide.id}
          className={`absolute top-0 left-0 w-full h-full transition-all duration-1000 ease-in-out ${
            currentSlide === slide.id 
              ? 'opacity-100 visible z-10' 
              : 'opacity-0 invisible z-0'
          }`}
        >
          {/* Background Overlay */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[rgba(43,44,40,0.7)] to-[rgba(10,186,181,0.6)] z-[1]" />
          
          {/* Background Media */}
          {slide.type === 'image' ? (
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={slide.id === 1}
              className="object-cover z-0"
              sizes="100vw"
              quality={90}
            />
          ) : (
            <video
              src={slide.src}
              autoPlay
              loop
              muted
              playsInline
              className="absolute top-1/2 left-1/2 min-w-full min-h-full w-auto h-auto -translate-x-1/2 -translate-y-1/2 object-cover z-0"
              aria-label={slide.alt}
            />
          )}

          {/* Content */}
          <div className="relative z-[2] flex items-end justify-center h-full pb-32 pt-32 px-8 text-center">
            <div className="max-w-[900px] mx-auto text-white">
              <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] mb-6 text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                {slide.title}
              </h1>
              
              <p className="font-futura text-lg md:text-xl leading-relaxed text-white/95 mb-10 drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] max-w-[700px] mx-auto">
                {slide.description}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                {/* Primary Action */}
                {slide.primaryAction.type === 'link' ? (
                  <Link 
                    href={slide.primaryAction.href || '#'}
                    className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#0ABAB5] text-[#2B2C28] font-semibold text-[15px] overflow-hidden transition-all hover:bg-[#089994] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(10,186,181,0.4)]"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {slide.primaryAction.icon}
                      {slide.primaryAction.label}
                    </span>
                  </Link>
                ) : (
                  <button
                    onClick={() => openBooking()}
                    className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#0ABAB5] text-[#2B2C28] font-semibold text-[15px] overflow-hidden transition-all hover:bg-[#089994] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(10,186,181,0.4)]"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {slide.primaryAction.icon}
                      {slide.primaryAction.label}
                    </span>
                  </button>
                )}

                {/* Secondary Action */}
                {slide.secondaryAction.type === 'link' ? (
                  <Link 
                    href={slide.secondaryAction.href || '#'}
                    className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-full bg-transparent border-2 border-white/50 text-white font-semibold text-[15px] overflow-hidden transition-all hover:bg-white/10 hover:border-white"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {slide.secondaryAction.icon}
                      {slide.secondaryAction.label}
                    </span>
                  </Link>
                ) : (
                  <button
                    onClick={() => openBooking()}
                    className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-full bg-transparent border-2 border-white/50 text-white font-semibold text-[15px] overflow-hidden transition-all hover:bg-white/10 hover:border-white"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {slide.secondaryAction.icon}
                      {slide.secondaryAction.label}
                    </span>
                  </button>
                )}
              </div>

              {/* Badges (Slide 4 only) */}
              {slide.badges && (
                <div className="flex flex-wrap gap-4 justify-center mt-8">
                  {slide.badges.map((badge, index) => (
                    <div 
                      key={index}
                      className={`flex items-center gap-2 px-5 py-3 rounded-full backdrop-blur-md border text-sm font-semibold ${
                        badge.gold 
                          ? 'bg-[rgba(191,152,80,0.2)] text-[#BF9850] border-[rgba(191,152,80,0.3)]' 
                          : 'bg-white/10 text-white/90 border-white/20'
                      } ${index === 2 ? 'hidden md:flex' : ''} ${index === 1 ? 'hidden sm:flex' : ''}`}
                    >
                      <span className={badge.gold ? 'text-[#BF9850]' : 'text-[#0ABAB5]'}>
                        {badge.icon}
                      </span>
                      <span>{badge.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Arrows */}
      <button 
        onClick={() => { prevSlide(); resetAutoplay(); }}
        className="absolute top-1/2 left-8 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all hover:bg-[rgba(10,186,181,0.3)] hover:border-[#0ABAB5] hover:scale-110 hidden md:flex"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        onClick={() => { nextSlide(); resetAutoplay(); }}
        className="absolute top-1/2 right-8 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all hover:bg-[rgba(10,186,181,0.3)] hover:border-[#0ABAB5] hover:scale-110 hidden md:flex"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {slides.map((slide) => (
          <button
            key={slide.id}
            onClick={() => { goToSlide(slide.id); resetAutoplay(); }}
            className={`h-3 rounded-full transition-all duration-300 ${
              currentSlide === slide.id 
                ? 'w-9 bg-[#0ABAB5] border border-white' 
                : 'w-3 bg-white/40 hover:bg-white/60 border-2 border-transparent'
            }`}
            aria-label={`Go to slide ${slide.id}`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSlider;
