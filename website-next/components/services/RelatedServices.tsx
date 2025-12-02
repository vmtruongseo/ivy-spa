'use client';

import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { Service } from '@/types/service';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';

interface RelatedServicesProps {
  services: Service[];
  currentServiceId: string;
}

export function RelatedServices({ services, currentServiceId }: RelatedServicesProps) {
  // Filter out current service and take 3
  const related = React.useMemo(() => {
    return services
      .filter(s => s.id !== currentServiceId)
      .slice(0, 3);
  }, [services, currentServiceId]);

  if (related.length === 0) return null;

  return (
    <section className="py-20 bg-spa-body">
      <Container>
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-4">
            Dịch Vụ Liên Quan
          </h2>
          <p className="font-futura text-lg text-gray-600">
            Các dịch vụ khác bạn có thể quan tâm
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {related.map((service) => (
            <Link 
              key={service.id}
              href={`/services/${service.slug || service.id}`}
              className="group bg-white rounded-xl overflow-hidden border border-[rgba(43,44,40,0.1)] hover:border-spa-primary hover:shadow-[0_12px_32px_rgba(10,186,181,0.15)] hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                  src={typeof service.image === 'string' ? service.image : service.image?.url || ''}
                  fallbackSrc={DEFAULT_IMAGES.service}
                  alt={service.name.vi}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              
              <div className="p-6">
                <div className="font-futura text-xs font-bold text-spa-primary uppercase tracking-widest mb-2">
                  {service.categoryId}
                </div>
                
                <h3 className="font-montserrat text-lg font-bold text-spa-ink mb-2 line-clamp-2 group-hover:text-spa-primary transition-colors">
                  {service.name.vi}
                </h3>
                
                <p className="font-futura text-sm text-gray-600 mb-4 line-clamp-2">
                  {service.description?.vi}
                </p>
                
                <div className="font-montserrat text-base font-bold text-spa-primary">
                  {service.price ? `${service.price.toLocaleString()}đ` : 'Liên hệ'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
