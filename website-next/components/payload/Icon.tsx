'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export const Icon = ({ className, ...props }: any) => (
  <div 
    className={cn("icon-container flex items-center justify-center w-[30px] h-[30px]", className)}
    {...props}
  >
    <img 
      src="/assets/images/ico.svg" 
      alt="IVY Spa Icon" 
      className="w-full h-full object-contain"
    />
  </div>
);
