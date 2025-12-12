'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';
import { Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/components/features/finance/CurrencyContext';

interface StickyBookingBarProps {
  serviceName: string;
  price: number;
  serviceId: string;
}

export function StickyBookingBar({ serviceName, price, serviceId }: StickyBookingBarProps) {
  const { openBooking } = useBooking();
  const { format } = useCurrency();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling down 300px
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div 
      className={cn(
        "fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50 transition-transform duration-300 transform pb-[env(safe-area-inset-bottom)]",
        isVisible ? "translate-y-0" : "translate-y-full"
      )}
    >
      <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
        <div className="hidden md:block">
          <h3 className="font-playfair font-bold text-spa-ink text-lg">{serviceName}</h3>
          <p className="text-spa-primary font-bold">{format(price)}</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="md:hidden flex-1">
            <p className="font-playfair font-bold text-spa-ink text-sm truncate">{serviceName}</p>
            <p className="text-spa-primary font-bold text-sm">{format(price)}</p>
          </div>
          
          <Button 
            onClick={() => openBooking(undefined, serviceId)}
            className="bg-spa-primary hover:bg-spa-ink text-white rounded-full px-6 py-6 font-bold shadow-lg flex-shrink-0"
          >
            <Calendar className="w-5 h-5 mr-2" />
            Đặt Lịch Ngay
          </Button>
        </div>
      </div>
    </div>
  );
}
