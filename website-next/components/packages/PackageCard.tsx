"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Package } from '@/payload-types';
import { cn, formatCurrency } from '@/lib/utils';

interface PackageCardProps {
  pkg: Package;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

export function PackageCard({ pkg, selectable = false, selected = false, onSelect }: PackageCardProps) {
  return (
    <div className={cn("border rounded-xl p-6 hover:shadow-lg transition-shadow bg-card flex flex-col h-full relative group", selected ? "border-primary ring-1 ring-primary" : "")}>

      {/* Selection Checkbox */}
      {selectable && (
        <div className="absolute top-3 right-3 z-20">
          <input
            type="checkbox"
            className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
            checked={selected}
            onChange={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <div className="mb-4 relative aspect-video overflow-hidden rounded-lg bg-muted">
        {typeof pkg.image === 'object' && pkg.image?.url ? (
          <img
            src={pkg.image.url}
            alt={pkg.image.alt || pkg.name}
            className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No Image
          </div>
        )}
      </div>
      <h3 className="font-playfair text-xl font-bold mb-2">{pkg.name}</h3>
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-2xl font-bold text-primary">
          {formatCurrency(pkg.price, 'USD', 'en-US')}
        </span>
        {pkg.originalPrice && (
          <span className="text-sm text-muted-foreground line-through">
            {formatCurrency(pkg.originalPrice, 'USD', 'en-US')}
          </span>
        )}
      </div>
      <p className="text-muted-foreground mb-6 text-sm line-clamp-3 flex-grow">
        {pkg.description || ''}
      </p>
      <Button className="w-full" asChild>
        <Link href={`/packages/${pkg.id}`}>Xem Chi Tiết</Link>
      </Button>
    </div>
  );
}
