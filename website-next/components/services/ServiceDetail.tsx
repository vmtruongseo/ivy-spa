'use client';

import React from 'react';
import { Clock, DollarSign, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Service } from '@/types/service';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Container } from '@/components/ui/container';
import { getServiceImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { useCurrency } from '@/components/features/finance/CurrencyContext';
import { MarkdownText } from '@/components/ui/markdown-text';

interface ServiceDetailProps {
  service: Service;
}

export function ServiceDetail({ service }: ServiceDetailProps) {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const { format } = useCurrency();
  const imageSrc = getServiceImage(service);

  return (
    <section id="serviceHero" className="py-12 md:py-16 bg-white border-b border-gray-100">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Column: Image */}
          <div className="relative aspect-[4/3] bg-gray-50 rounded-sm overflow-hidden shadow-xl group">
            <ImageWithFallback
              src={imageSrc}
              fallbackSrc={DEFAULT_IMAGES.service}
              alt={service.name[language]}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
            />
            {service.isPopular && (
              <div className="absolute top-6 left-6 bg-ivy-gold text-white text-xs font-bold px-4 py-2 uppercase tracking-wider rounded-sm shadow-md">
                Most Popular
              </div>
            )}
          </div>

          {/* Right Column: Hero Content */}
          <div className="flex flex-col justify-center">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-ivy-primary uppercase tracking-wider">
              <span>IVY Beauty & Spa</span>
              <span className="w-1 h-1 rounded-full bg-gray-300"></span>
              <span>Premium Service</span>
            </div>

            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-ivy-ink mb-6 leading-tight">
              {service.name[language]}
            </h1>

            <p className="font-futura text-lg text-gray-600 mb-8 leading-relaxed max-w-xl">
              <MarkdownText text={service.description?.[language] || ''} />
            </p>

            <div className="flex flex-wrap items-center gap-8 mb-10 p-6 bg-ivy-body-bg rounded-sm border border-ivy-primary/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-ivy-primary shadow-sm">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs text-gray-500 uppercase tracking-wide">{language === 'vi' ? 'Thời gian' : 'Duration'}</span>
                  <span className="font-bold text-ivy-ink">{service.duration} {language === 'vi' ? 'phút' : 'mins'}</span>
                </div>
              </div>

              <div className="w-px h-10 bg-gray-200 hidden sm:block"></div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-ivy-primary shadow-sm">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs text-gray-500 uppercase tracking-wide">{language === 'vi' ? 'Chi phí' : 'Price'}</span>
                  <span className="font-bold text-ivy-ink text-lg">
                    {service.isFree
                      ? (language === 'vi' ? 'Miễn phí' : 'Free')
                      : format(service.price)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-ivy-primary hover:bg-ivy-primary/90 text-white transition-all h-auto py-4 px-8 text-base font-bold uppercase tracking-wide shadow-lg shadow-ivy-primary/20"
                onClick={() => openBooking(undefined, service.id)}
              >
                <Calendar className="w-5 h-5 mr-2" />
                {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-ivy-ink text-ivy-ink hover:bg-ivy-ink hover:text-white transition-all h-auto py-4 px-8 text-base font-bold uppercase tracking-wide"
                onClick={() => {
                  const element = document.getElementById('service-overview');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {language === 'vi' ? 'Xem Chi Tiết' : 'Learn More'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
