'use client';

import React from 'react';
import Image from 'next/image';
import { Gallery } from '@/payload-types';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface ServiceBeforeAfterProps {
  galleries: Gallery[];
}

const DEFAULT_GALLERIES: Gallery[] = [
  {
    id: 'default-1',
    title: 'Default Result 1',
    service: 'default',
    beforeImage: { url: DEFAULT_IMAGES.treatment, alt: 'Before Treatment' } as any,
    afterImage: { url: DEFAULT_IMAGES.treatment, alt: 'After Treatment' } as any,
    updatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'default-2',
    title: 'Default Result 2',
    service: 'default',
    beforeImage: { url: DEFAULT_IMAGES.treatment, alt: 'Before Treatment' } as any,
    afterImage: { url: DEFAULT_IMAGES.treatment, alt: 'After Treatment' } as any,
    updatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  }
];

export function ServiceBeforeAfter({ galleries }: ServiceBeforeAfterProps) {
  const { language } = useLanguage();

  const displayGalleries = (galleries && galleries.length > 0) ? galleries : DEFAULT_GALLERIES;

  return (
    <section id="beforeAfter" className="py-20 bg-white">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-4">
            {language === 'vi' ? 'Kết Quả Điều Trị' : 'Treatment Results'}
          </h2>
          <p className="text-gray-600">
            {language === 'vi' 
              ? 'Hình ảnh thực tế từ khách hàng đã sử dụng dịch vụ' 
              : 'Real results from our satisfied clients'}
          </p>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto"
        >
          <CarouselContent>
            {displayGalleries.map((gallery, index) => (
              <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/2 pl-4">
                <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                  <div className="grid grid-cols-2 gap-0.5 bg-white">
                    {/* Before Image */}
                    <div className="relative aspect-[3/4] group">
                      <div className="absolute top-3 left-3 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded backdrop-blur-sm z-10">
                        BEFORE
                      </div>
                      {gallery.beforeImage && typeof gallery.beforeImage !== 'string' && gallery.beforeImage.url ? (
                        <Image
                          src={gallery.beforeImage.url}
                          alt="Before treatment"
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">No Image</div>
                      )}
                    </div>

                    {/* After Image */}
                    <div className="relative aspect-[3/4] group">
                      <div className="absolute top-3 right-3 bg-spa-primary/90 text-white text-xs font-bold px-2 py-1 rounded backdrop-blur-sm z-10">
                        AFTER
                      </div>
                      {gallery.afterImage && typeof gallery.afterImage !== 'string' && gallery.afterImage.url ? (
                        <Image
                          src={gallery.afterImage.url}
                          alt="After treatment"
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">No Image</div>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-playfair font-bold text-lg text-spa-ink mb-2">
                      {(gallery.title as any)?.[language] || (gallery.title as any)?.vi || 'Result'}
                    </h3>
                    {gallery.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {(gallery.description as any)[language] || (gallery.description as any).vi}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                      {gallery.patientAge && (
                        <div className="flex items-center gap-1">
                          <span>Age:</span>
                          <span className="text-spa-ink">{gallery.patientAge}</span>
                        </div>
                      )}
                      {gallery.treatmentDuration && (
                        <div className="flex items-center gap-1">
                          <span>Time:</span>
                          <span className="text-spa-ink">
                            {(gallery.treatmentDuration as any)[language] || (gallery.treatmentDuration as any).vi}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-12" />
          <CarouselNext className="hidden md:flex -right-12" />
        </Carousel>
      </Container>
    </section>
  );
}
