'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export const Logo = ({ className, ...props }: any) => (
  <div 
    className={cn("logo-container relative w-full max-w-[180px] h-[60px]", className)}
    {...props}
  >
    <Image
      src="/assets/images/logo.svg"
      alt="IVY Beauty & Spa"
      fill
      className="object-contain"
      priority
    />
  </div>
);
