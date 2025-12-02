'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { ServiceCard } from '@/components/services/ServiceCard';

export const ServiceGridBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { heading, description, services } = block;

  return (
    <section className="py-16 bg-white">
      <Container>
        <div className="text-center mb-12">
          {heading && (
            <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-4">
              {heading[language]}
            </h2>
          )}
          {description && (
            <p className="text-gray-600 max-w-2xl mx-auto">
              {description[language]}
            </p>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services?.map((service: any) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </Container>
    </section>
  );
};
