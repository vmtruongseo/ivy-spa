'use client';

import React from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const GalleryBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, images } = block;

  return (
    <section className="py-16 bg-gray-50">
      <Container>
        {heading && (
          <h2 className="font-playfair text-3xl font-bold text-center mb-10 text-spa-ink">
            {heading[language]}
          </h2>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {images?.map((item: any, index: number) => {
            if (!item.image || typeof item.image !== 'object' || !('url' in item.image)) return null;
            return (
            <div key={index} className="relative aspect-square rounded-sm overflow-hidden group">
              <Image
                src={item.image.url}
                alt={item.image.alt || `Gallery Image ${index + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              {item.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-center text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.caption[language]}
                </div>
              )}
            </div>
          )})}
        </div>
      </Container>
    </section>
  );
};
