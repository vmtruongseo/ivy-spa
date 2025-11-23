'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { SERVICES } from '@/data/services';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Service } from '@/types/service';
import { ServiceCardOverlay } from './ServiceCardOverlay';

interface BestSellerCarouselProps {
  services?: Service[];
}

export function BestSellerCarousel({ services = SERVICES }: BestSellerCarouselProps) {
  const { openBooking } = useBooking();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const scrollAmount = direction === 'left' ? -400 : 400;
      current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Select some services to feature (e.g., first 6)
  const featuredServices = services.slice(0, 6);

  return (
    <section className="py-20 bg-gradient-to-b from-spa-body to-[#F8FFFE] relative overflow-hidden">
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-spa-primary/20 to-transparent"></div>

      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-br from-spa-primary/10 to-spa-gold/10 border border-spa-primary/30 rounded-full mb-4">
            <Star className="w-4 h-4 text-spa-gold fill-spa-gold" />
            <span className="font-montserrat text-sm font-semibold text-spa-primary uppercase tracking-wider">
              Dịch Vụ Được Yêu Thích Nhất
            </span>
          </div>
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink">
            Best Sellers
          </h2>
        </div>

        <div className="relative group">
          {/* Navigation Buttons */}
          <button 
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-spa-ink hover:text-spa-primary hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 disabled:opacity-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-spa-ink hover:text-spa-primary hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 disabled:opacity-0"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Carousel Container */}
          <div 
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide px-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {featuredServices.map((service) => (
              <div 
                key={service.id} 
                className="min-w-[300px] md:min-w-[350px] snap-center"
              >
                <ServiceCardOverlay service={service} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
