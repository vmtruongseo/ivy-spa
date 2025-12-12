'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Button } from '@/components/ui/button';
import { Calendar, Tag, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import { Promotion } from '@/payload-types';
import { formatCurrency } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';

export const PromotionDetail = ({ promotion }: { promotion: Promotion }) => {
  const { openBooking } = useBooking();
  const {
    title,
    description,
    discountType,
    discountValue,
    startDate,
    endDate,
    image,
    applicableServices,
  } = promotion;

  const isExpired = new Date(endDate) < new Date();

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative h-[50vh] min-h-[400px]">
        <ImageWithFallback
          src={typeof image === 'object' && image?.url ? image.url : '/images/placeholder-promo.jpg'}
          fallbackSrc="/images/placeholder-promo.jpg"
          alt={title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <Container>
            <div className="max-w-3xl mx-auto text-center text-white space-y-6">
              <div className="inline-flex items-center gap-2 bg-ivy-primary/90 text-white px-4 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm">
                <Tag className="w-4 h-4" />
                {discountType === 'percentage' ? `Giảm ${discountValue}%` : `Giảm ${formatCurrency(discountValue)}`}
              </div>
              <h1 className="font-playfair text-4xl md:text-6xl font-bold leading-tight">
                {title}
              </h1>
              <div className="flex items-center justify-center gap-6 text-sm md:text-base">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-ivy-primary" />
                  <span>{new Date(startDate).toLocaleDateString('vi-VN')} - {new Date(endDate).toLocaleDateString('vi-VN')}</span>
                </div>
                {isExpired && (
                  <div className="bg-red-500 px-3 py-1 rounded text-xs font-bold uppercase">
                    Đã kết thúc
                  </div>
                )}
              </div>
            </div>
          </Container>
        </div>
      </section>

      <section className="py-16">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <div className="prose max-w-none">
                <h2 className="font-playfair text-2xl font-bold mb-4">Chi tiết ưu đãi</h2>
                <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                  {description}
                </p>
              </div>

              {/* Applicable Services */}
              {applicableServices && applicableServices.length > 0 && (
                <div className="bg-accent/5 p-8 rounded-2xl border border-border/50">
                  <h3 className="font-playfair text-xl font-bold mb-6 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-ivy-primary" />
                    Dịch vụ áp dụng
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {applicableServices.map((service: any) => (
                      <div key={service.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-4">
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <ImageWithFallback
                            src={service.image?.url || '/images/placeholder-service.jpg'}
                            fallbackSrc="/images/placeholder-service.jpg"
                            alt={service.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm mb-1">{service.name}</h4>
                          <p className="text-ivy-primary font-medium text-sm">
                            {formatCurrency(service.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-border/50 sticky top-24">
                <h3 className="font-playfair text-xl font-bold mb-6">Đặt lịch ngay</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Clock className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
                    <p>Ưu đãi có hạn. Vui lòng đặt lịch trước để được phục vụ tốt nhất.</p>
                  </div>
                  <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
                    <p>Áp dụng tại tất cả chi nhánh IVY Beauty & Spa.</p>
                  </div>
                </div>

                <Button 
                  className="w-full h-12 text-lg" 
                  disabled={isExpired}
                  onClick={() => openBooking()}
                >
                  {isExpired ? 'Đã kết thúc' : 'Nhận Ưu Đãi Ngay'}
                  {!isExpired && <ArrowRight className="w-5 h-5 ml-2" />}
                </Button>
                
                <p className="text-xs text-center text-muted-foreground mt-4">
                  *Điều khoản và điều kiện áp dụng
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};
