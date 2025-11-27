"use client";

import dynamic from 'next/dynamic';
import { Location } from '@/payload-types';

const CartSidebar = dynamic(() => import('@/components/features/cart/CartSidebar').then(mod => mod.CartSidebar), { ssr: false });
const WelcomePopup = dynamic(() => import('@/components/features/popup/WelcomePopup').then(mod => mod.WelcomePopup), { ssr: false });
const CookieConsent = dynamic(() => import('@/components/features/cookie/CookieConsent').then(mod => mod.CookieConsent), { ssr: false });
const ChatWidget = dynamic(() => import('@/components/ai/ChatWidget'), { ssr: false });
const FacebookPixel = dynamic(() => import('@/src/modules/integrations/components/FacebookPixel').then(mod => mod.FacebookPixel), { ssr: false });

interface ClientOverlaysProps {
  locations?: Location[];
}

export function ClientOverlays({ locations = [] }: ClientOverlaysProps) {
  return (
    <>
      <CartSidebar />
      <WelcomePopup locations={locations} />
      <CookieConsent />
      <ChatWidget />
      <FacebookPixel />
    </>
  );
}
