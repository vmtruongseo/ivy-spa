
import React from 'react';
import Image from 'next/image';
import { LucideIcon, Package, Image as ImageIcon } from 'lucide-react';
import { cn } from "@/lib/utils";

interface ItemImageProps {
  image?: string | { url?: string } | null;
  alt: string;
  fallbackIcon?: LucideIcon;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export default function ItemImage({
  image,
  alt,
  fallbackIcon: Icon = ImageIcon,
  className,
  fill = true,
  width,
  height
}: ItemImageProps) {
  const imageUrl = typeof image === 'string' ? image : image?.url;

  if (imageUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-gray-100", className)}>
        <Image
          src={imageUrl}
          alt={alt}
          fill={fill}
          width={!fill ? width : undefined}
          height={!fill ? height : undefined}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-center bg-gray-100 text-gray-300", className)}>
      <Icon className="w-1/2 h-1/2" />
    </div>
  );
}
