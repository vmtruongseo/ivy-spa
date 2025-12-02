"use client";

import dynamic from 'next/dynamic';

const ChatWidget = dynamic(() => import('@/components/ai/ChatWidget'), { ssr: false });

export function WebappClientOverlays() {
  return (
    <>
      <ChatWidget />
    </>
  );
}
