'use client';

import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';
import { formatCurrency } from '@/lib/utils';

interface CategoryBookingCTAProps {
  categoryName?: string;
  minPrice?: number;
  maxPrice?: number;
}

export function CategoryBookingCTA({ categoryName, minPrice, maxPrice }: CategoryBookingCTAProps) {
  const { openBooking } = useBooking();

  const scrollToServices = () => {
    const element = document.getElementById('service-listing');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-20 bg-spa-ink text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full border-[40px] border-white"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full border-[40px] border-white"></div>
      </div>

      <Container className="relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold mb-6">
            {categoryName ? `Đặt Lịch ${categoryName}` : 'Bạn Đã Sẵn Sàng Thay Đổi?'}
          </h2>
          <p className="font-futura text-lg md:text-xl text-gray-300 mb-10 leading-relaxed">
            {categoryName 
              ? `Trải nghiệm dịch vụ ${categoryName} đẳng cấp 5 sao tại IVY Beauty & Spa. Đội ngũ chuyên gia hàng đầu sẵn sàng phục vụ bạn.`
              : 'Đặt lịch ngay hôm nay để trải nghiệm dịch vụ đẳng cấp 5 sao và nhận ưu đãi đặc biệt cho khách hàng mới.'
            }
          </p>

          {minPrice !== undefined && maxPrice !== undefined && (
            <div className="mb-10">
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 backdrop-blur-sm rounded-full border border-white/10">
                <span className="font-futura text-sm text-gray-400 uppercase tracking-wider">Mức giá tham khảo</span>
                <span className="w-px h-4 bg-white/20"></span>
                <span className="font-playfair font-bold text-spa-primary text-xl">
                  {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
                </span>
              </div>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => openBooking()}
              className="bg-spa-primary hover:bg-white hover:text-spa-primary text-white px-10 py-8 rounded-full font-montserrat text-lg font-bold tracking-wide transition-all duration-300 shadow-[0_8px_24px_rgba(10,186,181,0.3)] w-full sm:w-auto"
            >
              <Calendar className="w-6 h-6 mr-3" />
              Đặt Lịch Tư Vấn
            </Button>

            <Button 
              variant="outline"
              onClick={scrollToServices}
              className="bg-transparent border-2 border-white/20 text-white hover:bg-white hover:text-spa-ink px-10 py-8 rounded-full font-montserrat text-lg font-bold tracking-wide transition-all duration-300 w-full sm:w-auto"
            >
              Xem Tất Cả Dịch Vụ
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
