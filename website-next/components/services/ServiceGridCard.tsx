import React from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { Service, Media, Category } from '@/payload-types';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

interface ServiceGridCardProps {
  service: Service;
}

const ServiceGridCard: React.FC<ServiceGridCardProps> = ({ service }) => {
  const {
    name,
    slug,
    price,
    duration,
    category,
    image,
    description,
  } = service;

  const categoryName = typeof category === 'object' && category ? category.name : '';
  
  const categoryImage = typeof category === 'object' && category?.imageUrl ? category.imageUrl : null;
  const imageUrl = (typeof image === 'object' && image?.url) ? image.url : (categoryImage || DEFAULT_IMAGES.service);
  
  const imageAlt = typeof image === 'object' && image?.alt ? image.alt : name;

  // Helper to extract text from lexical description if needed, 
  // but for now assuming we might have a short description or excerpt.
  // Since the Service type has a complex description object, we might need a helper to render it or just use a placeholder.
  // For this card, we'll try to use a simple text representation if available, or just hide it if it's too complex.
  // Actually, looking at the type, description is a rich text object. 
  // We might want to add a 'shortDescription' field to the schema later, or just not show description in grid.
  // For now, let's skip description in grid or use a static placeholder if needed.
  
  return (
    <Link href={`/services/${slug}`} className="group block">
      <div className="bg-white rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(10,186,181,0.15)] h-full flex flex-col">
        {/* Image Container */}
        <div className="relative w-full pt-[66.67%] overflow-hidden">
          <ImageWithFallback
            src={imageUrl}
            fallbackSrc={DEFAULT_IMAGES.service}
            alt={imageAlt}
            fill
            quality={90}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-3 flex-grow">
          {/* Category */}
          {categoryName && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ivy-primary/10 rounded-md font-montserrat text-xs font-semibold text-ivy-primary uppercase self-start">
              {categoryName}
            </div>
          )}

          {/* Title */}
          <h3 className="font-playfair text-xl font-bold text-ivy-ink m-0 leading-[1.3] min-h-[52px] line-clamp-2">
            {name}
          </h3>

          {/* Description - Optional/Hidden for now as it's rich text */}
          {/* <div className="font-futura text-sm font-normal text-ivy-ink/70 leading-[1.6] m-0 line-clamp-2">
            {shortDescription}
          </div> */}

          {/* Meta: Price & Duration */}
          <div className="flex justify-between items-center pt-3 border-t border-ivy-primary/10 mt-auto">
            <div className="font-montserrat text-base font-bold text-ivy-primary">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)}
            </div>
            {duration && (
              <div className="flex items-center gap-1 font-montserrat text-[13px] text-ivy-ink/60">
                <Clock className="w-4 h-4" />
                <span>{duration} min</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ServiceGridCard;
