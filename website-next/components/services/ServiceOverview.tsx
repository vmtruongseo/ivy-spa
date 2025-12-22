'use client';

import React from 'react';
import { Clock, DollarSign, ShieldCheck, RefreshCw, Calendar, CheckCircle } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Service } from '@/types/service';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useCurrency } from '@/components/features/finance/CurrencyContext';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';
import { RichText } from '@/components/ui/RichText';
import { MarkdownText } from '@/components/ui/markdown-text';

interface ServiceOverviewProps {
  service: Service;
}

export function ServiceOverview({ service }: ServiceOverviewProps) {
  const { language } = useLanguage();
  const { format } = useCurrency();
  const { openBooking } = useBooking();

  return (
    <section id="service-overview" className="py-16 bg-white">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content (Left 2/3) */}
          <div className="lg:col-span-2">
            <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-6">
              {language === 'vi' ? 'Chi Tiết Dịch Vụ' : 'Service Details'}
            </h2>

            <div className="prose prose-lg text-gray-600 mb-8">
              {service.content ? (
                <RichText content={service.content} />
              ) : (
                <MarkdownText text={service.description?.[language] || ''} />
              )}
            </div>

            {/* Highlights Grid */}
            {service.highlights && service.highlights.length > 0 && (
              <div className="p-8 bg-ivy-body-bg rounded-2xl border border-ivy-primary/10 mt-8">
                <h3 className="font-playfair font-bold text-xl text-ivy-ink mb-4">
                  {language === 'vi' ? 'Điểm Nổi Bật' : 'Highlights'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {service.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-ivy-primary flex-shrink-0" />
                      <div>
                        {highlight.title && (
                          <strong className="block text-ivy-ink">{highlight.title[language]}</strong>
                        )}
                        {highlight.text && (
                          <span className="text-sm text-gray-600">{highlight.text[language]}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar (Right 1/3) */}
          <div className="lg:col-span-1 space-y-8">
            {/* Quick Info Card */}
            <div className="bg-white p-6 rounded-sm shadow-lg border border-gray-100 sticky top-24">
              <h3 className="font-playfair text-xl font-bold text-ivy-ink mb-6 pb-4 border-b border-gray-100">
                {language === 'vi' ? 'Thông Tin Nhanh' : 'Quick Info'}
              </h3>

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <Clock className="w-5 h-5 text-ivy-primary" />
                    <span>{language === 'vi' ? 'Thời gian' : 'Duration'}</span>
                  </div>
                  <span className="font-bold text-ivy-ink">{service.duration} {language === 'vi' ? 'phút' : 'mins'}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <DollarSign className="w-5 h-5 text-ivy-primary" />
                    <span>{language === 'vi' ? 'Chi phí' : 'Price'}</span>
                  </div>
                  <span className="font-bold text-ivy-primary text-lg">
                    {service.isFree
                      ? (language === 'vi' ? 'Miễn phí' : 'Free')
                      : format(service.price)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <ShieldCheck className="w-5 h-5 text-ivy-primary" />
                    <span>{language === 'vi' ? 'Bảo hành' : 'Warranty'}</span>
                  </div>
                  <span className="font-bold text-ivy-ink">
                    {language === 'vi' ? 'Cam kết hiệu quả' : 'Guaranteed'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <RefreshCw className="w-5 h-5 text-ivy-primary" />
                    <span>{language === 'vi' ? 'Nghỉ dưỡng' : 'Recovery'}</span>
                  </div>
                  <span className="font-bold text-ivy-ink">
                    {language === 'vi' ? 'Không cần' : 'None'}
                  </span>
                </div>
              </div>

              <Button
                className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white py-6 text-lg font-bold uppercase tracking-wide shadow-lg shadow-ivy-primary/20"
                onClick={() => openBooking(undefined, service.id)}
              >
                <Calendar className="w-5 h-5 mr-2" />
                {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
              </Button>

              <p className="text-xs text-center text-gray-500 mt-4">
                {language === 'vi'
                  ? '* Giá chưa bao gồm ưu đãi hiện hành'
                  : '* Price excludes current promotions'}
              </p>
            </div>

            {/* Why Choose Us Mini */}
            <div className="bg-ivy-body-bg p-6 rounded-sm">
              <h3 className="font-playfair text-lg font-bold text-ivy-ink mb-4">
                {language === 'vi' ? 'Tại Sao Chọn IVY?' : 'Why Choose IVY?'}
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-ivy-primary mt-0.5" />
                  <span>{language === 'vi' ? 'Đội ngũ bác sĩ da liễu hàng đầu' : 'Top dermatologists team'}</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-ivy-primary mt-0.5" />
                  <span>{language === 'vi' ? 'Công nghệ FDA chứng nhận' : 'FDA approved technology'}</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-ivy-primary mt-0.5" />
                  <span>{language === 'vi' ? 'Không gian sang trọng, riêng tư' : 'Luxury & private space'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
