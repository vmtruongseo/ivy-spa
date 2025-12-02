'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { RichText } from '@/components/ui/RichText';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const ContentBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { content } = block;

  return (
    <section className="py-16 bg-white">
      <Container>
        <div className="prose prose-lg max-w-4xl mx-auto">
          <RichText content={content[language]} />
        </div>
      </Container>
    </section>
  );
};
