'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/components/features/booking/BookingContext';
import { cn } from '@/lib/utils';

interface BookingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'primary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function BookingButton({ 
  children, 
  className, 
  variant = 'default',
  size = 'default',
  onClick,
  ...props 
}: BookingButtonProps) {
  const { openBooking } = useBooking();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    openBooking();
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <Button 
      variant={variant} 
      size={size} 
      className={cn(className)} 
      onClick={handleClick}
      {...props}
    >
      {children}
    </Button>
  );
}
