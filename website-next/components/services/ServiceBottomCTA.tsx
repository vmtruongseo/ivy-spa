'use client';

import React from 'react';
import { Calendar, Search, Phone, CheckCircle, Star, Award, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';
import { useLanguage } from '@/components/features/language/LanguageContext';
import Link from 'next/link';

export function ServiceBottomCTA() {
  const { openBooking } = useBooking();
  const { language } = useLanguage();

  return (
    <div className="bg-ivy-primary rounded-2xl p-8 md:p-12 relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-ivy-primary-light rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-ivy-gold rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
      </div>

      <Container className="relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-ivy-primary/10 text-ivy-primary px-4 py-2 rounded-full mb-6">
            <Award className="w-4 h-4" />
            <span className="text-sm font-bold font-montserrat uppercase tracking-wider">
              {language === 'vi' ? 'Ưu Đãi Đặc Biệt' : 'Special Offer'}
            </span>
          </div>

          {/* Title */}
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-6 leading-tight">
            {language === 'vi' ? 'Sẵn Sàng ' : 'Ready to '}
            <span className="text-white italic">
              {language === 'vi' ? 'Biến Đổi' : 'Transform'}
            </span>
            {language === 'vi' ? ' Vẻ Đẹp Của Bạn?' : ' Your Beauty?'}
          </h2>

          {/* Description */}
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            {language === 'vi'
              ? 'Đặt lịch ngay hôm nay để nhận tư vấn miễn phí từ chuyên gia và nhận ưu đãi lên đến 30% cho khách hàng mới.'
              : 'Book today for a free consultation with our experts and get up to 30% off for new clients.'}
          </p>

          {/* Features */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-10">
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
              <CheckCircle className="w-5 h-5 text-ivy-primary" />
              <span className="font-medium text-sm">
                {language === 'vi' ? 'Tư vấn 24/7 miễn phí' : 'Free 24/7 Consultation'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
              <CheckCircle className="w-5 h-5 text-ivy-primary" />
              <span className="font-medium text-sm">
                {language === 'vi' ? 'Cam kết hiệu quả' : 'Effectiveness Committed'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
              <CheckCircle className="w-5 h-5 text-ivy-primary" />
              <span className="font-medium text-sm">
                {language === 'vi' ? 'Hoàn tiền nếu không hài lòng' : 'Satisfaction Guaranteed'}
              </span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16">
            <Button
              onClick={() => openBooking()}
              className="bg-ivy-primary hover:bg-ivy-primary/90 text-white px-8 py-6 rounded-full font-montserrat font-bold shadow-lg shadow-ivy-primary/20 w-full md:w-auto"
            >
              <Calendar className="w-5 h-5 mr-2" />
              {language === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}
            </Button>

            <Link href="/services" className="w-full md:w-auto">
              <Button variant="outline" className="border-ivy-ink text-ivy-ink hover:bg-ivy-ink hover:text-white px-8 py-6 rounded-full font-montserrat font-bold w-full">
                <Search className="w-5 h-5 mr-2" />
                {language === 'vi' ? 'Tìm Dịch Vụ' : 'Find Services'}
              </Button>
            </Link>

            <a href="tel:02873008989" className="w-full md:w-auto">
              <Button variant="ghost" className="text-gray-600 hover:text-ivy-primary px-8 py-6 rounded-full font-montserrat font-bold w-full">
                <Phone className="w-5 h-5 mr-2" />
                028 7300 8989
              </Button>
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 dark:border-zinc-800 pt-10">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3 text-blue-500">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <strong className="text-2xl font-playfair font-bold text-ivy-ink dark:text-white">20,000+</strong>
              <span className="text-sm text-gray-500 uppercase tracking-wide">
                {language === 'vi' ? 'Khách hàng tin tưởng' : 'Trusted Clients'}
              </span>
            </div>

            <div className="flex flex-col items-center md:border-l md:border-r border-gray-100 dark:border-zinc-800">
              <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center mb-3 text-yellow-500">
                <Star className="w-6 h-6" />
              </div>
              <strong className="text-2xl font-playfair font-bold text-ivy-ink dark:text-white">4.9/5</strong>
              <span className="text-sm text-gray-500 uppercase tracking-wide">
                {language === 'vi' ? 'Đánh giá trung bình' : 'Average Rating'}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-3 text-green-500">
                <Award className="w-6 h-6" />
              </div>
              <strong className="text-2xl font-playfair font-bold text-ivy-ink dark:text-white">ISO 9001</strong>
              <span className="text-sm text-gray-500 uppercase tracking-wide">
                {language === 'vi' ? 'Chứng nhận chất lượng' : 'Quality Certified'}
              </span>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
