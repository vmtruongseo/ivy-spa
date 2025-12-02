'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Gift, MapPin, Globe, ArrowRight, ChevronDown, Crosshair } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Location } from '@/types/global';
import { findNearestLocation } from "@/lib/booking-utils";

interface WelcomePopupProps {
  locations?: Location[];
}

export function WelcomePopup({ locations = [] }: WelcomePopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState('');

  useEffect(() => {
    const checkAndShowPopup = () => {
      // Check if popup has been shown
      const hasSeenPopup = localStorage.getItem('hasSeenWelcomePopup');
      // Check if cookie consent has been handled (accepted or rejected)
      const cookieConsent = localStorage.getItem('cookieConsent');

      if (!hasSeenPopup && cookieConsent) {
        // Show after 2 seconds
        const timer = setTimeout(() => setIsOpen(true), 2000);
        return () => clearTimeout(timer);
      }
    };

    // Check on mount
    const cleanup = checkAndShowPopup();

    // Listen for cookie consent updates
    const handleCookieUpdate = () => {
      checkAndShowPopup();
    };

    window.addEventListener('cookieConsentUpdated', handleCookieUpdate);

    return () => {
      if (cleanup) cleanup();
      window.removeEventListener('cookieConsentUpdated', handleCookieUpdate);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('hasSeenWelcomePopup', 'true');
  };

  const handleConfirm = () => {
    if (location && language) {
      // Save preferences logic here
      handleClose();
    }
  };

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      alert('Trình duyệt của bạn không hỗ trợ định vị.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Use shared utility
        // Cast locations to any because of type mismatch between payload-types and global types
        const result = findNearestLocation(latitude, longitude, locations as any);

        if (result) {
          setLocation(result.location.id);
          // Optional: Show a toast or message
          // alert(`Đã tìm thấy chi nhánh gần nhất: ${result.location.name} (${result.distance.toFixed(1)}km)`);
        } else {
          alert('Không tìm thấy tọa độ của các chi nhánh.');
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Không thể lấy vị trí của bạn. Vui lòng chọn thủ công.');
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white border-none shadow-2xl gap-0">
        {/* Close Button */}
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-8 pb-6 text-center">
          <DialogTitle className="sr-only">Chào Mừng Đến IVY Beauty & Spa</DialogTitle>
          <div className="flex justify-center mb-4">
            <Link href="/">
              <Image
                src="/assets/images/logo.svg"
                alt="IVY Beauty & Spa"
                width={120}
                height={40}
                className="h-10 w-auto object-contain"
              />
            </Link>
          </div>
          <h2 className="font-playfair text-2xl font-bold text-ivy-text-primary mb-2">
            Chào Mừng Đến IVY Beauty & Spa
          </h2>
          <p className="font-futura text-gray-500 text-sm">
            Chọn chi nhánh và ngôn ngữ để trải nghiệm tốt nhất
          </p>
        </div>

        {/* Free Gift Badge */}
        <div className="mx-6 mb-6 bg-gradient-to-r from-[#0ABAB5]/10 to-[#0ABAB5]/5 border border-[#0ABAB5]/20 rounded-xl p-4 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 text-ivy-primary">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-montserrat font-bold text-ivy-text-primary text-sm mb-1">
              Quà Tặng Đặc Biệt!
            </h4>
            <p className="font-futura text-xs text-gray-600 leading-relaxed">
              <strong>Khách hàng mới lần đầu</strong> nhận ngay dịch vụ <strong>Phân Tích Da Chuyên Sâu</strong> miễn phí khi đặt lịch hẹn
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-8 pb-8 space-y-6">
          {/* Location Selection */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-ivy-text-primary">
              <MapPin className="w-4 h-4 text-ivy-primary" />
              Chi Nhánh
            </label>
            <div className="relative">
              <select 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-sm focus:outline-none focus:border-ivy-primary focus:ring-1 focus:ring-ivy-primary transition-all cursor-pointer"
              >
                <option value="" disabled>Chọn chi nhánh của bạn...</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {typeof loc.name === 'string' ? loc.name : loc.name?.vi || loc.name?.en || "Chi nhánh"}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            <button 
              type="button"
              onClick={handleFindNearest}
              className="flex items-center gap-1.5 text-sm text-ivy-primary font-medium hover:underline mt-2"
            >
              <Crosshair className="w-3 h-3" />
              Tìm chi nhánh gần nhất
            </button>
          </div>

          {/* Language Selection */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-ivy-text-primary">
              <Globe className="w-4 h-4 text-ivy-primary" />
              Ngôn Ngữ / Language
            </label>
            <div className="relative">
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-sm focus:outline-none focus:border-ivy-primary focus:ring-1 focus:ring-ivy-primary transition-all cursor-pointer"
              >
                <option value="" disabled>Chọn ngôn ngữ / Select language...</option>
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleClose}
            className="flex-1 border-gray-200 hover:bg-white hover:text-gray-900"
          >
            Bỏ Qua
          </Button>
          <Button 
            onClick={handleConfirm}
            className="flex-1 bg-ivy-primary hover:bg-ivy-primary-hover text-white shadow-lg shadow-ivy-primary/20"
          >
            Xác Nhận
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
