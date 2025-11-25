"use client";

import * as React from "react";
import { Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { SessionProvider } from "next-auth/react";
import { BookingProvider } from "@/components/features/booking/BookingContext";
import { LanguageProvider } from "@/components/features/language/LanguageContext";
import { CartProvider } from "@/components/features/cart/CartContext";
import { QuickViewProvider } from "@/components/features/quickview/QuickViewContext";
import { QuickViewModal } from "@/components/features/quickview/QuickViewModal";
import { Toaster } from "sonner";
import { PushNotificationProvider } from "@/contexts/PushNotificationContext";
import { UIProvider } from "@/components/providers/UIContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <LanguageProvider>
          <UIProvider>
            <CartProvider>
              <Suspense fallback={null}>
                <BookingProvider>
                  <QuickViewProvider>
                    <PushNotificationProvider>
                      {children}
                      <QuickViewModal />
                      <Toaster position="top-center" richColors />
                    </PushNotificationProvider>
                  </QuickViewProvider>
                </BookingProvider>
              </Suspense>
            </CartProvider>
          </UIProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
