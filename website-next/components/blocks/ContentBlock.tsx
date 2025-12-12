'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { RichText } from '@/components/ui/RichText';
import { useLanguage } from '@/components/features/language/LanguageContext';

export const ContentBlock = ({ block }: { block: any }) => {
  const { language } = useLanguage();
  const { content } = block;

  const getLocalizedContent = (content: any) => {
    // If it has a 'root' property, it's likely the Lexical state directly
    if (content?.root) return content;
    // If it has language keys, pick the correct one
    if (content && typeof content === 'object' && language in content) {
      return content[language];
    }
    // Fallback
    return content?.en || content?.vi || content;
  };

  const displayContent = getLocalizedContent(content);

  return (
    <section className="py-16 bg-white">
      <Container>
        <div className="prose prose-lg max-w-4xl mx-auto">
          <RichText content={displayContent} />
        </div>
      </Container>
    </section>
  );
};
