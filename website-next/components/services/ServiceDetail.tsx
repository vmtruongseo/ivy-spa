'use client';

import React from 'react';
import { Clock, DollarSign, Check, Star, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Service } from '@/types/service';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/utils';
import { getServiceImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { RichText } from '@/components/ui/RichText';

interface ServiceDetailProps {
  service: Service;
}

export function ServiceDetail({ service }: ServiceDetailProps) {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const imageSrc = getServiceImage(service);

  return (
    <section className="py-12 md:py-20 bg-white">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left Column: Image */}
          <div className="relative aspect-[4/3] bg-gray-50 rounded-sm overflow-hidden shadow-lg">
            <ImageWithFallback
              src={imageSrc}
              fallbackSrc={DEFAULT_IMAGES.service}
              alt={service.name[language]}
              fill
              className="object-cover"
              priority
            />
            {service.isPopular && (
              <div className="absolute top-4 left-4 bg-spa-gold text-white text-xs font-bold px-3 py-1.5 uppercase tracking-wider rounded-sm shadow-sm">
                Most Popular
              </div>
            )}
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col justify-center">
            <h1 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-spa-ink mb-6 leading-tight">
              {service.name[language]}
            </h1>

            <div className="flex flex-wrap items-center gap-6 mb-8 text-sm font-medium text-gray-600">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-spa-primary" />
                <span>{service.duration} {language === 'vi' ? 'phút' : 'mins'}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-spa-primary" />
                <span className="text-lg font-bold text-spa-ink">
                  {service.isFree 
                    ? (language === 'vi' ? 'Miễn phí' : 'Free') 
                    : `$${service.price}`}
                </span>
              </div>
            </div>

            <div className="prose prose-lg text-gray-600 mb-8">
              {service.content ? (
                <RichText content={service.content} />
              ) : (
                <p>{service.description?.[language]}</p>
              )}
            </div>

            {service.highlights && service.highlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {service.highlights.map((highlight, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-spa-highlight/30 rounded-sm">
                    {/* We would map icon string to Lucide icon here, but for now just use Check */}
                    <Check className="w-5 h-5 text-spa-primary mt-0.5 flex-shrink-0" />
                    <div>
                      {highlight.title && (
                        <h4 className="font-bold text-sm text-spa-ink mb-1">{highlight.title[language]}</h4>
                      )}
                      {highlight.text && (
                        <p className="text-sm text-gray-600">{highlight.text[language]}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-spa-ink hover:bg-spa-primary text-white transition-colors h-auto py-4 text-base uppercase tracking-wide flex-1"
                onClick={() => openBooking(undefined, service.id)}
              >
                <Calendar className="w-5 h-5 mr-2" />
                {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
              </Button>
              <Button 
                variant="outline"
                size="lg" 
                className="border-spa-ink text-spa-ink hover:bg-spa-ink hover:text-white transition-colors h-auto py-4 text-base uppercase tracking-wide flex-1"
                onClick={() => {
                  const element = document.getElementById('service-benefits');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {language === 'vi' ? 'Xem Chi Tiết' : 'Learn More'}
              </Button>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        {service.benefits && service.benefits.length > 0 && (
          <div id="service-benefits" className="mt-20 pt-20 border-t border-gray-100">
            <h2 className="font-playfair text-3xl font-bold text-center text-spa-ink mb-12">
              {language === 'vi' ? 'Lợi Ích Dịch Vụ' : 'Service Benefits'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {service.benefits.map((benefit, idx) => (
                <div key={idx} className="text-center p-6 rounded-sm hover:bg-gray-50 transition-colors">
                  <div className="w-16 h-16 mx-auto bg-spa-primary/10 rounded-full flex items-center justify-center text-spa-primary mb-6">
                    <Star className="w-8 h-8" />
                  </div>
                  <h3 className="font-playfair text-xl font-bold text-spa-ink mb-3">
                    {benefit.title[language]}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {benefit.description[language]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
