"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';

const BookingModal = dynamic(() => import('@/components/features/booking/BookingModal').then(mod => mod.BookingModal), {
  ssr: false
});

interface BookingContextType {
  openBooking: (locationId?: string, serviceId?: string, categoryId?: string, packageId?: string) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [initialLocationId, setInitialLocationId] = useState<string | undefined>(undefined);
  const [initialServiceId, setInitialServiceId] = useState<string | undefined>(undefined);
  const [initialCategoryId, setInitialCategoryId] = useState<string | undefined>(undefined);
  const [initialPackageId, setInitialPackageId] = useState<string | undefined>(undefined);

  const openBooking = (locationId?: string, serviceId?: string, categoryId?: string, packageId?: string) => {
    // Try to get params from URL if not provided
    // Only use URL category if no specific service is selected (to avoid filtering out the selected service)
    const urlCategory = searchParams?.get('category');
    const finalCategoryId = categoryId || (!serviceId && urlCategory ? urlCategory : undefined);

    // We could also support ?service=... in URL but usually that's handled by the page
    const urlService = searchParams?.get('service');
    const finalServiceId = serviceId || urlService || undefined;

    console.log("BookingContext: openBooking called with:", { locationId, serviceId, categoryId, packageId });
    console.log("BookingContext: Resolved params:", {
      locationId,
      serviceId: finalServiceId,
      categoryId: finalCategoryId,
      packageId
    });

    setInitialLocationId(locationId);
    setInitialServiceId(finalServiceId);
    setInitialCategoryId(finalCategoryId);
    setInitialPackageId(packageId);
    setIsOpen(true);
  };

  const closeBooking = () => {
    setIsOpen(false);
    // Reset after animation might be better, but this is fine for now
    setTimeout(() => {
      setInitialLocationId(undefined);
      setInitialServiceId(undefined);
      setInitialCategoryId(undefined);
      setInitialPackageId(undefined);
    }, 300);
  };

  return (
    <BookingContext.Provider value={{ openBooking, closeBooking }}>
      {children}
      <BookingModal
        isOpen={isOpen}
        onClose={closeBooking}
        initialLocationId={initialLocationId}
        initialServiceId={initialServiceId}
        initialCategoryId={initialCategoryId}
        initialPackageId={initialPackageId}
      />
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    // Return a dummy context to avoid crashing in Kiosk or other isolated views
    // But log a warning if someone tries to actually USE the functions
    return {
      openBooking: () => console.warn('BookingProvider is missing. openBooking ignored.'),
      closeBooking: () => console.warn('BookingProvider is missing. closeBooking ignored.')
    };
  }
  return context;
}
