'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Star, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/types/product';
import { useCart } from '@/components/features/cart/CartContext';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { cn, formatCurrency } from '@/lib/utils';
import { getProductImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductCardProps {
  product: Product;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

export function ProductCard({ product, selectable = false, selected = false, onSelect }: ProductCardProps) {
  const { addItem } = useCart();
  const { language } = useLanguage();
  const imageSrc = getProductImage(product);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name[language],
      price: product.price,
      quantity: 1,
      image: product.image
    });
  };

  return (
    <div className={cn("group relative bg-white rounded-sm border hover:shadow-lg transition-all duration-300 flex flex-col h-full", selected ? "border-spa-primary ring-1 ring-spa-primary" : "border-gray-100")}>
      {/* Selection Checkbox */}
      {selectable && (
        <div className="absolute top-3 right-3 z-20">
          <input
            type="checkbox"
            className="w-5 h-5 rounded border-gray-300 text-spa-primary focus:ring-spa-primary cursor-pointer"
            checked={selected}
            onChange={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.bestseller && (
          <span className="bg-spa-gold text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
            Best Seller
          </span>
        )}
        {product.new && (
          <span className="bg-spa-primary text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
            New
          </span>
        )}
        {!product.inStock && (
          <span className="bg-gray-500 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
            Out of Stock
          </span>
        )}
      </div>

      {/* Image */}
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-gray-50">
        <ImageWithFallback
          src={imageSrc}
          fallbackSrc={DEFAULT_IMAGES.product}
          alt={product.name[language]}
          fill
          quality={90}
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full bg-white text-spa-ink hover:bg-spa-primary hover:text-white transition-colors"
            onClick={(e) => {
              e.preventDefault();
              // Quick view logic here
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full bg-white text-spa-ink hover:bg-spa-primary hover:text-white transition-colors"
            onClick={handleAddToCart}
            disabled={!product.inStock}
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="mb-1 text-xs text-gray-500 font-montserrat uppercase tracking-wider">
          {product.brand}
        </div>

        <Link href={`/products/${product.slug}`} className="block mb-2">
          <h3 className="font-playfair text-lg font-bold text-spa-ink line-clamp-2 group-hover:text-spa-primary transition-colors min-h-[3.5rem]">
            {product.name[language]}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mb-3">
          <div className="flex text-spa-gold">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-3 h-3",
                  i < Math.floor(product.rating) ? "fill-current" : "text-gray-300"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-gray-400">({product.reviewCount})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(product.originalPrice, product.currency || 'USD', language === 'vi' ? 'vi-VN' : 'en-US')}
              </span>
            )}
            <span className="font-montserrat font-bold text-lg text-spa-primary">
              {formatCurrency(product.price, product.currency || 'USD', language === 'vi' ? 'vi-VN' : 'en-US')}
            </span>
          </div>

          <Button
            size="sm"
            className="bg-white border border-spa-ink text-spa-ink hover:bg-spa-ink hover:text-white transition-colors text-xs px-3 h-8"
            onClick={handleAddToCart}
            disabled={!product.inStock}
          >
            {language === 'vi' ? 'Thêm vào giỏ' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-sm border border-gray-100 h-full flex flex-col">
      <div className="relative aspect-square w-full">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <Skeleton className="h-3 w-1/3 mb-2" />
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-6 w-2/3 mb-4" />
        <div className="mt-auto flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}
