"use client";

import dynamic from 'next/dynamic';

const CartSidebar = dynamic(() => import('@/components/features/cart/CartSidebar').then(mod => mod.CartSidebar), { ssr: false });
const WelcomePopup = dynamic(() => import('@/components/features/popup/WelcomePopup').then(mod => mod.WelcomePopup), { ssr: false });
const CookieConsent = dynamic(() => import('@/components/features/cookie/CookieConsent').then(mod => mod.CookieConsent), { ssr: false });

export function ClientOverlays() {
  return (
    <>
      <CartSidebar />
      <WelcomePopup />
      <CookieConsent />
    </>
  );
}
