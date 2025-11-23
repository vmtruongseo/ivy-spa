'use client';

import React from 'react';
import Image from 'next/image';
import { Calendar, ChevronDown, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';

export function ServicesHero() {
  const { openBooking } = useBooking();

  const scrollToServices = () => {
    const element = document.getElementById('services-list');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative py-16 md:py-24 bg-spa-body overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="space-y-8">
            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-spa-ink leading-tight">
              Giải Pháp Làm Đẹp Toàn Diện
            </h1>
            <p className="font-futura text-lg text-gray-600 leading-relaxed max-w-xl">
              Kết hợp tinh hoa dưỡng da phương Đông với công nghệ y khoa tiên tiến từ Bắc Mỹ, 
              IVY Beauty & Spa mang đến làn da khỏe đẹp với hiệu quả rõ rệt và bền vững.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 py-4 border-t border-b border-gray-100">
              <div className="text-center lg:text-left">
                <div className="font-playfair text-3xl font-bold text-spa-primary">28+</div>
                <div className="font-montserrat text-sm text-gray-500 uppercase tracking-wider mt-1">Dịch Vụ</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="font-playfair text-3xl font-bold text-spa-primary">6</div>
                <div className="font-montserrat text-sm text-gray-500 uppercase tracking-wider mt-1">Danh Mục</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="font-playfair text-3xl font-bold text-spa-primary">20K+</div>
                <div className="font-montserrat text-sm text-gray-500 uppercase tracking-wider mt-1">Khách Hàng</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                className="bg-spa-primary hover:bg-spa-accent text-white px-8 py-6 rounded-none font-montserrat font-medium tracking-wide flex items-center justify-center gap-2"
                onClick={() => openBooking()}
              >
                <Calendar className="w-5 h-5" />
                Đặt Lịch Ngay
              </Button>
              <Button 
                variant="outline" 
                className="border-spa-ink text-spa-ink hover:bg-spa-ink hover:text-white px-8 py-6 rounded-none font-montserrat font-medium tracking-wide flex items-center justify-center gap-2"
                onClick={scrollToServices}
              >
                <ChevronDown className="w-5 h-5" />
                Xem Dịch Vụ
              </Button>
            </div>
          </div>

          {/* Image Content */}
          <div className="relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=600&q=80&fit=crop"
                alt="IVY Beauty Services"
                fill
                className="object-cover"
              />
            </div>
            
            {/* Badge */}
            <div className="absolute -bottom-6 -left-6 bg-white p-6 shadow-xl flex items-center gap-4 max-w-xs z-10">
              <div className="bg-spa-highlight p-3 rounded-full">
                <Award className="w-8 h-8 text-spa-primary" />
              </div>
              <div>
                <div className="font-playfair font-bold text-spa-ink">Chất Lượng Đảm Bảo</div>
                <div className="font-futura text-sm text-gray-500">ISO 9001:2015</div>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-spa-gold/10 -z-10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-spa-primary/10 -z-10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
