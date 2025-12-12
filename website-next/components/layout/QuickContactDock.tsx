'use client';

import { useState } from 'react';
import { X, Phone, CalendarCheck, Headset } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBooking } from '@/components/features/booking/BookingContext';
import PushNotificationBell from '@/components/PushNotificationBell';

export function QuickContactDock() {
  const [isOpen, setIsOpen] = useState(false);
  const { openBooking } = useBooking();

  // Debug log to verify rendering
  console.log('QuickContactDock rendered');

  return (
    <div id="quick-contact-dock" className="fixed right-5 bottom-24 lg:bottom-5 z-[9998] flex flex-col items-end gap-4 pointer-events-none pb-[env(safe-area-inset-bottom)]">
      {/* Contact Options Menu */}
      <div 
        id="quick-contact-menu" 
        className={cn(
          "flex flex-col items-end gap-3 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] origin-bottom-right",
          isOpen ? "opacity-100 scale-100 translate-y-0 visible" : "opacity-0 scale-75 translate-y-4 invisible"
        )}
      >
        {/* Hotline */}
        <a 
          href="tel:0909123456" 
          className="group flex items-center gap-3 text-decoration-none pointer-events-none"
          aria-label="Hotline"
        >
          <span className="bg-white text-ivy-text-primary px-3 py-1.5 rounded-lg shadow-md text-sm font-medium opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
            0909 123 456
          </span>
          <div className="w-10 h-10 rounded-full bg-white text-ivy-primary shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-105 pointer-events-auto">
            <Phone className="w-5 h-5" />
          </div>
        </a>
        
        {/* Zalo */}
        <a 
          href="https://zalo.me/0909123456" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="group flex items-center gap-3 text-decoration-none pointer-events-none"
          aria-label="Zalo"
        >
          <span className="bg-white text-ivy-text-primary px-3 py-1.5 rounded-lg shadow-md text-sm font-medium opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
            Chat Zalo
          </span>
          <div className="w-10 h-10 rounded-full bg-[#0068FF] text-white shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-105 pointer-events-auto">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.803 1.352 5.298 3.446 7.042l-.614 2.464c-.046.184.064.37.248.417.053.013.108.013.161 0l3.288-.987c1.444.539 2.982.821 4.471.821 5.523 0 10-4.145 10-9.243S17.523 2 12 2zm.964 13.5l-2.143-2.571-4.179 2.571 4.607-6 2.143 2.571 4.179-2.571-4.607 6z"/>
            </svg>
          </div>
        </a>
        
        {/* Messenger */}
        <a 
          href="https://m.me/ivybeautyspa" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="group flex items-center gap-3 text-decoration-none pointer-events-none"
          aria-label="Messenger"
        >
          <span className="bg-white text-ivy-text-primary px-3 py-1.5 rounded-lg shadow-md text-sm font-medium opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
            Messenger
          </span>
          <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#00B2FF] to-[#006AFF] text-white shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-105 pointer-events-auto">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.874 1.456 5.44 3.727 7.09V22l3.57-1.96c.953.27 1.963.416 3.003.416 5.523 0 10-4.145 10-9.243S17.523 2 12 2zm.994 12.39l-2.556-2.723-4.988 2.723 5.483-5.817 2.618 2.723 4.925-2.723-5.482 5.817z"/>
            </svg>
          </div>
        </a>
        
        {/* WhatsApp */}
        <a 
          href="https://wa.me/84909123456" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="group flex items-center gap-3 text-decoration-none pointer-events-none"
          aria-label="WhatsApp"
        >
          <span className="bg-white text-ivy-text-primary px-3 py-1.5 rounded-lg shadow-md text-sm font-medium opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
            WhatsApp
          </span>
          <div className="w-10 h-10 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-active:scale-105 pointer-events-auto">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          </div>
        </a>
      </div>

      {/* Notifications (Always Visible) */}
      <div className="group flex items-center gap-3 z-50">
        <span className="bg-white text-ivy-text-primary px-3 py-1.5 rounded-lg shadow-md text-sm font-medium opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
          Thông báo
        </span>
        <div className="flex-shrink-0 pointer-events-auto">
          <PushNotificationBell placement="dock" />
        </div>
      </div>
      
      {/* Main Contact Toggle Button */}
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-ivy-primary to-[#088C88] text-white shadow-[0_4px_16px_rgba(0,0,0,0.15)] flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_6px_24px_rgba(0,0,0,0.2)] active:scale-105 z-10 pointer-events-auto"
        aria-label="Liên hệ"
      >
        <div className="relative w-6 h-6">
          <Headset 
            className={cn(
              "absolute inset-0 w-full h-full transition-all duration-300",
              isOpen ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
            )} 
          />
          <X 
            className={cn(
              "absolute inset-0 w-full h-full transition-all duration-300",
              isOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
            )} 
          />
        </div>
      </button>
      
      {/* Booking Button (Always visible, Primary CTA) */}
      <button 
        type="button" 
        onClick={() => openBooking()}
        className="w-14 h-14 rounded-full bg-ivy-gold text-white shadow-[0_4px_16px_rgba(0,0,0,0.15)] flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_6px_24px_rgba(0,0,0,0.2)] active:scale-105 animate-pulse-slow pointer-events-auto"
        aria-label="Đặt lịch ngay"
      >
        <CalendarCheck className="w-7 h-7" />
      </button>
    </div>
  );
}
