'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, CalendarCheck, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUI } from '@/components/providers/UIContext';
import { useBooking } from '@/components/features/booking/BookingContext';
import PushNotificationBell from '@/components/PushNotificationBell';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { openSearch, toggleMobileMenu, isMobileMenuOpen } = useUI();
  const { openBooking } = useBooking();

  const isHome = pathname === '/' || pathname === '/home';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] lg:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-2">
        {/* Home */}
        <Link 
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-1 w-full h-full",
            isHome ? "text-ivy-primary" : "text-gray-500 hover:text-gray-900"
          )}
        >
          <Home className="w-6 h-6" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>

        {/* Search */}
        <button 
          onClick={openSearch}
          className="flex flex-col items-center justify-center gap-1 w-full h-full text-gray-500 hover:text-gray-900"
        >
          <Search className="w-6 h-6" />
          <span className="text-[10px] font-medium">Search</span>
        </button>

        {/* Booking (Highlighted) */}
        <button 
          onClick={() => openBooking()}
          className="flex flex-col items-center justify-center gap-1 w-full h-full -mt-6"
        >
          <div className="w-14 h-14 rounded-full bg-ivy-primary text-white shadow-lg flex items-center justify-center transform transition-transform active:scale-95 border-4 border-white">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-medium text-ivy-primary mt-1">Booking</span>
        </button>

        {/* Notification */}
        <div className="flex flex-col items-center justify-center gap-1 w-full h-full text-gray-500 hover:text-gray-900">
           <div className="relative">
             <PushNotificationBell placement="bottom-nav" />
           </div>
           <span className="text-[10px] font-medium -mt-1">Notify</span>
        </div>

        {/* Menu */}
        <button 
          onClick={toggleMobileMenu}
          className={cn(
            "flex flex-col items-center justify-center gap-1 w-full h-full",
            isMobileMenuOpen ? "text-ivy-primary" : "text-gray-500 hover:text-gray-900"
          )}
        >
          <Menu className="w-6 h-6" />
          <span className="text-[10px] font-medium">Menu</span>
        </button>
      </div>
    </div>
  );
}
