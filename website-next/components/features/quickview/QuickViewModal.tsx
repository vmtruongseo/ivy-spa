'use client';

import React from 'react';
import Link from 'next/link';
import { X, Clock, Check, Calendar, ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogClose, DialogTitle } from '@/components/ui/dialog';
import { useQuickView } from './QuickViewContext';
import { useBooking } from '@/components/features/booking/BookingContext';
import { formatCurrency } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { CATEGORIES } from '@/data/services';
import { getServiceImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

export function QuickViewModal() {
  const { isOpen, closeQuickView, selectedService } = useQuickView();
  const { openBooking } = useBooking();
  const { language } = useLanguage();
  const lang = language as 'vi' | 'en';

  if (!selectedService) return null;

  const category = CATEGORIES.find(c => c.id === selectedService.categoryId);
  const categoryName = category ? category.name[lang] : '';

  // Image Fallback Logic: Service Image -> Category Image -> Placeholder
  const imageSrc = getServiceImage(selectedService, category);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeQuickView()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white border-none shadow-2xl sm:rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 h-full max-h-[90vh] md:max-h-[600px] overflow-y-auto md:overflow-hidden">
          
          {/* Left Side: Image */}
          <div className="relative h-64 md:h-full w-full bg-gray-100">
            <ImageWithFallback
              src={imageSrc}
              fallbackSrc={DEFAULT_IMAGES.service}
              alt={selectedService.name[lang]}
              fill
              className="object-cover"
            />
            {selectedService.discount && (
              <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                -{selectedService.discount}%
              </div>
            )}
          </div>

          {/* Right Side: Content */}
          <div className="flex flex-col p-6 md:p-8 lg:p-10 overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-bold tracking-widest text-ivy-primary uppercase">
                {categoryName}
              </span>
              <DialogClose className="rounded-full p-1 hover:bg-gray-100 transition-colors">
                <X className="h-5 w-5 text-gray-500" />
              </DialogClose>
            </div>

            <DialogTitle className="font-playfair text-2xl md:text-3xl font-bold text-ivy-ink mb-2">
              {selectedService.name[lang]}
            </DialogTitle>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-2xl font-bold text-ivy-primary">
                {selectedService.price ? formatCurrency(selectedService.price * 1000) : 'Liên hệ'}
              </span>
              {selectedService.duration && (
                <div className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  <Clock className="h-4 w-4" />
                  {selectedService.duration} phút
                </div>
              )}
            </div>

            <div className="prose prose-sm text-gray-600 mb-6 flex-grow">
              <p>{selectedService.description?.[lang]}</p>
              
              {/* Benefits / Highlights if available */}
              {/* This is a placeholder as the Service type might not have benefits yet */}
              <div className="mt-4 space-y-2">
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-ivy-primary mt-1 shrink-0" />
                  <span>Công nghệ hiện đại chuẩn y khoa</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-ivy-primary mt-1 shrink-0" />
                  <span>Hiệu quả thấy rõ ngay sau liệu trình đầu tiên</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-ivy-primary mt-1 shrink-0" />
                  <span>Không đau, không cần nghỉ dưỡng</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-6 border-t border-gray-100">
              <button
                onClick={() => {
                  closeQuickView();
                  openBooking(selectedService.id);
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-ivy-primary text-white py-3 px-6 rounded-full font-medium hover:bg-ivy-primary/90 transition-all shadow-lg shadow-ivy-primary/20"
              >
                <Calendar className="h-5 w-5" />
                Đặt Lịch Ngay
              </button>
              <Link
                href={`/services/${selectedService.slug || selectedService.id}`}
                onClick={closeQuickView}
                className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-ivy-ink py-3 px-6 rounded-full font-medium hover:bg-gray-50 transition-all"
              >
                Xem Chi Tiết
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
