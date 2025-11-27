'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, Compass, Tag, Star, Users, Heart, Zap, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useBooking } from '@/components/features/booking/BookingContext';

export function Hero() {
  const { openBooking } = useBooking();
  const [currentSlide, setCurrentSlide] = useState(0);

  const SLIDES = [
    {
      id: 1,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
      title: (
        <>
          IVY Beauty & Spa<br />
          <span className="text-ivy-primary">Expert Care. Proven Results</span>
        </>
      ),
      description: "Canada Premier Medical Esthetics & Beauty Destination",
      actions: [
        { label: "Đặt Lịch Ngay", icon: Calendar, variant: "primary", onClick: () => openBooking() },
        { label: "Khám Phá Dịch Vụ", icon: Compass, variant: "outline", href: "/services" }
      ]
    },
    {
      id: 2,
      type: 'video',
      src: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
      title: (
        <>
          Chào Hè 2025<br />
          <span className="text-ivy-primary">Giảm đến 40%</span>
        </>
      ),
      description: "Combo trị mụn + trẻ hóa da toàn diện. Ưu đãi có hạn, áp dụng đến 30/06/2025",
      actions: [
        { label: "Xem Ưu Đãi", icon: Tag, variant: "primary", href: "/promotions" },
        { label: "Đăng Ký Ngay", variant: "outline", onClick: () => openBooking() }
      ]
    },
    {
      id: 3,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
      title: (
        <>
          Công Nghệ<br />
          <span className="text-ivy-primary">Thế Hệ Mới</span>
        </>
      ),
      description: "Pico Laser, HIFU, Thermage - Máy móc hiện đại nhập khẩu chính hãng, mang lại hiệu quả tối ưu và an toàn tuyệt đối",
      actions: [
        { label: "Tìm Hiểu Thêm", icon: Zap, variant: "primary", href: "/about#technology" },
        { label: "Tư Vấn Miễn Phí", variant: "outline", onClick: () => openBooking() }
      ]
    },
    {
      id: 4,
      type: 'video',
      src: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
      title: (
        <>
          Hàng Ngàn<br />
          <span className="text-ivy-primary">Khách Hàng Tin Tưởng</span>
        </>
      ),
      description: "\"Đội ngũ chuyên nghiệp, tận tâm. Kết quả vượt ngoài mong đợi. Tôi rất hài lòng với dịch vụ tại IVY Spa!\" - Ms. Thanh Hương",
      actions: [
        { label: "Xem Review", icon: MessageSquare, variant: "primary", href: "/reviews" },
        { label: "Trải Nghiệm Ngay", variant: "outline", onClick: () => openBooking() }
      ],
      badges: [
        { icon: Star, label: "4.9/5 Google" },
        { icon: Users, label: "10,000+ Khách Hàng" },
        { icon: Heart, label: "98% Hài Lòng" }
      ]
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <section className="relative w-full h-screen min-h-[600px] overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        {SLIDES.map((slide, index) => (
          index === currentSlide && (
            <motion.div
              key={slide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 w-full h-full"
            >
              {/* Background */}
              <div className="absolute inset-0 z-0">
                {slide.type === 'video' ? (
                  <video
                    src={slide.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={slide.src}
                    alt="Hero Background"
                    fill
                    className="object-cover"
                    priority={index === 0}
                    quality={90}
                    sizes="100vw"
                  />
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#2B2C28]/70 to-[#0ABAB5]/60 mix-blend-multiply" />
              </div>

              {/* Content */}
              <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center pt-20">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="max-w-4xl mx-auto"
                >
                  <h1 className="font-playfair font-bold text-4xl md:text-6xl lg:text-7xl text-white mb-6 leading-tight drop-shadow-lg">
                    {slide.title}
                  </h1>
                  <p className="font-futura text-lg md:text-xl text-white/95 mb-10 max-w-2xl mx-auto drop-shadow-md leading-relaxed">
                    {slide.description}
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                    {slide.actions.map((action, idx) => {
                      const Icon = action.icon;
                      if (action.href) {
                        return (
                          <Link key={idx} href={action.href}>
                            <Button 
                              variant={action.variant as any} 
                              size="lg"
                              className={cn(
                                "rounded-full px-8 min-w-[200px]",
                                action.variant === 'outline' && "text-white border-white/50 hover:bg-white/10 hover:border-white"
                              )}
                            >
                              {Icon && <Icon className="w-5 h-5 mr-2" />}
                              {action.label}
                            </Button>
                          </Link>
                        );
                      }
                      return (
                        <Button 
                          key={idx}
                          variant={action.variant as any}
                          size="lg"
                          onClick={action.onClick}
                          className={cn(
                            "rounded-full px-8 min-w-[200px]",
                            action.variant === 'outline' && "text-white border-white/50 hover:bg-white/10 hover:border-white"
                          )}
                        >
                          {Icon && <Icon className="w-5 h-5 mr-2" />}
                          {action.label}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Badges */}
                  {slide.badges && (
                    <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                      {slide.badges.map((badge, idx) => (
                        <div 
                          key={idx}
                          className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 font-montserrat text-sm font-medium"
                        >
                          <badge.icon className="w-5 h-5 text-ivy-gold" />
                          {badge.label}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          )
        ))}
      </AnimatePresence>

      {/* Navigation Arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/30 text-white flex items-center justify-center hover:bg-ivy-primary/30 hover:border-ivy-primary transition-all duration-300 hidden md:flex"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/30 text-white flex items-center justify-center hover:bg-ivy-primary/30 hover:border-ivy-primary transition-all duration-300 hidden md:flex"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={cn(
              "h-3 rounded-full transition-all duration-300 border border-transparent",
              currentSlide === index 
                ? "w-9 bg-ivy-primary border-white" 
                : "w-3 bg-white/40 hover:bg-white/60"
            )}
          />
        ))}
      </div>
    </section>
  );
}
