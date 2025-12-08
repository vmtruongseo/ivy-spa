'use client';

import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/features/cart/CartContext';
import { cn } from '@/lib/utils';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';

interface PackageAddToCartButtonProps {
  pkg: {
    id: string;
    name: string;
    price: number;
    image?: string | null;
    includedItems?: Array<{
      name: string;
      quantity: number;
      type: 'product' | 'service';
    }>;
  };
  className?: string;
  variant?: 'default' | 'icon';
}

export function PackageAddToCartButton({ pkg, className, variant = 'default' }: PackageAddToCartButtonProps) {
  const { addItem } = useCart();

  const handleAddToCart = () => {
    addItem({
      id: pkg.id,
      name: pkg.name,
      price: pkg.price,
      quantity: 1,
      image: pkg.image || DEFAULT_IMAGES.product,
      type: 'package',
      includedItems: pkg.includedItems
    });
  };

  if (variant === 'icon') {
    return (
      <button 
        onClick={handleAddToCart}
        className={cn(
          "p-2.5 rounded-full bg-ivy-primary text-white hover:bg-ivy-primary/90 transition-colors shadow-md hover:shadow-lg flex items-center justify-center",
          className
        )}
        title="Add to Cart"
      >
        <ShoppingBag className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button 
      onClick={handleAddToCart}
      className={cn(
        "bg-ivy-primary text-white px-8 py-3 rounded-full font-bold hover:bg-ivy-primary/90 transition-colors shadow-lg hover:shadow-xl flex items-center gap-2 w-full md:w-auto justify-center",
        className
      )}
    >
      <ShoppingBag className="w-5 h-5" />
      Buy Now
    </button>
  );
}
