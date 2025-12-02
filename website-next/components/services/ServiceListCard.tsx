import React from 'react';
import Link from 'next/link';
import { Clock, ArrowRight } from 'lucide-react';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

interface ServiceListCardProps {
  service: any;
  lang?: 'vi' | 'en';
}

const ServiceListCard: React.FC<ServiceListCardProps> = ({ service, lang = 'vi' }) => {
  const {
    id,
    slug,
    price,
    duration,
    category,
    image,
  } = service;

  // Handle localized name
  const name = typeof service.name === 'object' ? service.name[lang] : service.name;
  
  // Handle localized description
  const description = typeof service.description === 'object' ? service.description[lang] : service.description;

  // Handle category name
  let categoryName = '';
  if (typeof category === 'object' && category) {
    categoryName = typeof category.name === 'object' ? category.name[lang] : category.name;
  }

  // Handle image URL
  const categoryImage = typeof category === 'object' && category?.imageUrl ? category.imageUrl : null;
  const imageUrl = (typeof image === 'object' && image?.url) ? image.url : (typeof image === 'string' ? image : (categoryImage || DEFAULT_IMAGES.service));
  
  const imageAlt = typeof image === 'object' && image?.alt ? image.alt : name;

  return (
    <Link href={`/services/${slug || id}`} className="group block">
      <div className="bg-white rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.06)] grid grid-cols-1 md:grid-cols-[280px_1fr] gap-0 md:gap-6 transition-all duration-300 hover:translate-x-2 hover:shadow-[0_8px_24px_rgba(10,186,181,0.15)] border border-gray-100">
        {/* Image Container */}
        <div className="relative w-full h-[220px] md:h-full overflow-hidden">
          <ImageWithFallback
            src={imageUrl}
            fallbackSrc={DEFAULT_IMAGES.service}
            alt={imageAlt}
            fill
            quality={90}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 280px"
          />
        </div>

        {/* Content */}
        <div className="p-6 md:py-6 md:pr-6 md:pl-0 flex flex-col justify-between h-full">
          <div className="flex flex-col gap-3">
            {/* Category */}
            {categoryName && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ivy-primary/10 rounded-md font-montserrat text-xs font-semibold text-ivy-primary uppercase self-start">
                {categoryName}
              </div>
            )}

            {/* Title */}
            <h3 className="font-playfair text-2xl font-bold text-ivy-ink m-0 leading-[1.3] group-hover:text-ivy-primary transition-colors">
              {name}
            </h3>

            {/* Description */}
            {description && (
              <p className="font-futura text-sm font-normal text-ivy-ink/70 leading-[1.6] m-0 line-clamp-2">
                {description}
              </p>
            )}
          </div>

          {/* Footer: Meta & Action */}
          <div className="flex justify-between items-center pt-4 border-t border-ivy-primary/10 mt-4">
            <div className="flex flex-col gap-2">
              <div className="font-montserrat text-lg font-bold text-ivy-primary">
                {price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price) : 'Liên hệ'}
              </div>
              {duration && (
                <div className="flex items-center gap-1 font-montserrat text-sm text-ivy-ink/60">
                  <Clock className="w-4 h-4" />
                  <span>{duration} min</span>
                </div>
              )}
            </div>

            <div className="w-12 h-12 flex items-center justify-center bg-ivy-primary border-none rounded-full text-white transition-all duration-300 group-hover:bg-ivy-primary-dark group-hover:scale-110">
              <ArrowRight className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ServiceListCard;
