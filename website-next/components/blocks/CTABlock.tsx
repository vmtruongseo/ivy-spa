'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const CTABlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, subheading, buttonText, buttonLink, backgroundImage } = block;

  return (
    <section className="relative py-20 text-white overflow-hidden">
      {backgroundImage && typeof backgroundImage === 'object' && 'url' in backgroundImage ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={backgroundImage.url}
            alt={backgroundImage.alt || 'CTA Background'}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-spa-primary/90 mix-blend-multiply" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-spa-primary z-0" />
      )}
      
      <Container className="relative z-10 text-center">
        <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
          {heading[language]}
        </h2>
        {subheading && (
          <p className="font-futura text-lg mb-8 max-w-2xl mx-auto opacity-90">
            {subheading[language]}
          </p>
        )}
        <Button asChild size="lg" variant="secondary" className="bg-white text-spa-primary hover:bg-gray-100">
          <Link href={buttonLink}>
            {buttonText[language]}
          </Link>
        </Button>
      </Container>
    </section>
  );
};
