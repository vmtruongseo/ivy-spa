'use client';

import React from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const HeroBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, subheading, backgroundImage } = block;

  return (
    <section className="relative h-[60vh] min-h-[400px] flex items-center justify-center text-white overflow-hidden">
      {backgroundImage && (
        <div className="absolute inset-0 z-0">
          <Image
            src={backgroundImage.url}
            alt={backgroundImage.alt || 'Hero Background'}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
      )}
      <Container className="relative z-10 text-center">
        <h1 className="font-playfair text-4xl md:text-6xl font-bold mb-4">
          {heading[language]}
        </h1>
        {subheading && (
          <p className="font-futura text-lg md:text-xl max-w-2xl mx-auto">
            {subheading[language]}
          </p>
        )}
      </Container>
    </section>
  );
};
