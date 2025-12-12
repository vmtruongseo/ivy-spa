"use client";

import dynamic from 'next/dynamic';
import { Location } from '@/types/global';

const CartSidebar = dynamic(() => import('@/components/features/cart/CartSidebar').then(mod => mod.CartSidebar), { ssr: false });
const WelcomePopup = dynamic(() => import('@/components/features/popup/WelcomePopup').then(mod => mod.WelcomePopup), { ssr: false });
const CookieConsent = dynamic(() => import('@/components/features/cookie/CookieConsent').then(mod => mod.CookieConsent), { ssr: false });
// ChatWidget removed to avoid duplication with Support Module
const FacebookPixel = dynamic(() => import('@/src/modules/integrations/components/FacebookPixel').then(mod => mod.FacebookPixel), { ssr: false });

interface ClientOverlaysProps {
  locations?: Location[];
  marketingSettings?: any;
}

export function ClientOverlays({ locations = [], marketingSettings }: ClientOverlaysProps) {
  return (
    <>
      <CartSidebar />
      <WelcomePopup locations={locations} />
      <CookieConsent marketingSettings={marketingSettings} />
      <FacebookPixel />
    </>
  );
}
