'use client';

import React from 'react';
import { Service } from '@/types/service';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Check, Clock, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';

interface ServicePricingProps {
  service: Service;
}

export function ServicePricing({ service }: ServicePricingProps) {
  const { language } = useLanguage();
  const { openBooking } = useBooking();

  const price = service.price;
  const duration = service.duration;
  const highlights = service.highlights || [];

  return (
    <section id="servicePricing" className="py-20 bg-gradient-to-br from-spa-primary/5 to-spa-gold/5">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-4">
            {language === 'vi' ? 'Bảng Giá Dịch Vụ' : 'Service Pricing'}
          </h2>
          <p className="text-gray-600">
            {language === 'vi' 
              ? 'Chi phí minh bạch, không phát sinh' 
              : 'Transparent pricing, no hidden costs'}
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-spa-primary/10 overflow-hidden relative group hover:-translate-y-2 transition-transform duration-300">
            {/* Badge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-gradient-to-r from-spa-primary to-spa-gold text-white text-xs font-bold px-6 py-2 rounded-b-xl shadow-lg uppercase tracking-wider">
              {language === 'vi' ? 'Gói Tiêu Chuẩn' : 'Standard Package'}
            </div>

            <div className="p-8 pt-12 text-center border-b border-gray-100">
              <h3 className="font-playfair font-bold text-2xl text-spa-ink mb-2">
                {service.name[language]}
              </h3>
              <div className="flex items-center justify-center gap-2 text-gray-500 mb-6">
                <Clock className="w-4 h-4" />
                <span className="font-futura">{duration} {language === 'vi' ? 'phút' : 'mins'}</span>
              </div>
              
              <div className="text-4xl font-bold text-spa-primary font-montserrat mb-2">
                {formatCurrency(price, language === 'vi' ? 'VND' : 'USD')}
              </div>
              {service.isFirstTimeOnly && (
                <div className="text-sm text-spa-gold font-medium bg-spa-gold/10 inline-block px-3 py-1 rounded-full">
                  {language === 'vi' ? 'Ưu đãi trải nghiệm lần đầu' : 'First-time trial offer'}
                </div>
              )}
            </div>

            <div className="p-8 bg-gray-50/50">
              <ul className="space-y-4 mb-8">
                {highlights.length > 0 ? (
                  highlights.map((highlight, index) => (
                    <li key={index} className="flex items-start gap-3 text-left">
                      <div className="mt-1 w-5 h-5 rounded-full bg-spa-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-spa-primary" />
                      </div>
                      <span className="text-gray-600 text-sm">
                        {highlight.text?.[language] || highlight.text?.vi}
                      </span>
                    </li>
                  ))
                ) : (
                  // Fallback highlights if none provided
                  <>
                    <li className="flex items-start gap-3 text-left">
                      <div className="mt-1 w-5 h-5 rounded-full bg-spa-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-spa-primary" />
                      </div>
                      <span className="text-gray-600 text-sm">
                        {language === 'vi' ? 'Tư vấn & thăm khám miễn phí' : 'Free consultation'}
                      </span>
                    </li>
                    <li className="flex items-start gap-3 text-left">
                      <div className="mt-1 w-5 h-5 rounded-full bg-spa-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-spa-primary" />
                      </div>
                      <span className="text-gray-600 text-sm">
                        {language === 'vi' ? 'Cam kết hiệu quả điều trị' : 'Treatment effectiveness commitment'}
                      </span>
                    </li>
                  </>
                )}
              </ul>

              <Button 
                onClick={() => openBooking(service.id)}
                className="w-full bg-spa-primary hover:bg-spa-primary/90 text-white h-12 rounded-full font-bold shadow-lg shadow-spa-primary/20"
              >
                {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
