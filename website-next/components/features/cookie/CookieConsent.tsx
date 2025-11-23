'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Cookie } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Small delay for animation
      setTimeout(() => setIsVisible(true), 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setIsVisible(false);
  };

  const handleReject = () => {
    localStorage.setItem('cookieConsent', 'rejected');
    setIsVisible(false);
  };

  return (
    <div 
      className={cn(
        "fixed bottom-0 left-0 right-0 bg-white border-t-2 border-ivy-primary shadow-[0_-4px_24px_rgba(0,0,0,0.12)] z-[9999] transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
        isVisible ? "translate-y-0" : "translate-y-full"
      )}
    >
      <div className="container mx-auto max-w-[1400px] px-6 py-6 md:py-8">
        <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
          {/* Icon */}
          <div className="w-14 h-14 rounded-full bg-[#0ABAB5]/10 flex items-center justify-center shrink-0">
            <Cookie className="w-8 h-8 text-ivy-primary" />
          </div>

          {/* Text */}
          <div className="flex-1 text-center lg:text-left">
            <h3 className="font-montserrat font-bold text-lg text-ivy-text-primary mb-2">
              Chúng Tôi Sử Dụng Cookies
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
              Để cải thiện trải nghiệm của bạn trên website. Chúng tôi sử dụng cookies 
              để phân tích lưu lượng truy cập và cá nhân hóa nội dung. Bạn có thể chọn 
              chấp nhận hoặc tùy chỉnh cài đặt.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <Button 
              variant="outline" 
              onClick={() => {}} // Open preferences modal
              className="w-full sm:w-auto border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              Tùy Chỉnh
            </Button>
            <Button 
              variant="outline"
              onClick={handleReject}
              className="w-full sm:w-auto border-gray-300 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            >
              Từ Chối Tất Cả
            </Button>
            <Button 
              onClick={handleAccept}
              className="w-full sm:w-auto bg-ivy-primary hover:bg-ivy-primary-hover text-white shadow-lg shadow-ivy-primary/20"
            >
              Chấp Nhận Tất Cả
            </Button>
          </div>
        </div>

        {/* Links */}
        <div className="mt-4 lg:mt-0 lg:absolute lg:bottom-4 lg:left-[104px] flex items-center justify-center lg:justify-start gap-3 text-xs text-gray-400">
          <Link href="/privacy-policy" className="hover:text-ivy-primary hover:underline transition-colors">
            Chính Sách Bảo Mật
          </Link>
          <span>•</span>
          <Link href="/terms-of-service" className="hover:text-ivy-primary hover:underline transition-colors">
            Điều Khoản Dịch Vụ
          </Link>
        </div>
      </div>
    </div>
  );
}
