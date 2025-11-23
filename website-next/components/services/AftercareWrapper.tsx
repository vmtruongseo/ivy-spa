'use client';

import React from 'react';
import { useLanguage } from '@/components/features/language/LanguageContext';
import AftercareSection from './AftercareSection';
import { AftercareContent } from '@/types/aftercare';

interface AftercareWrapperProps {
  data: {
    vi: AftercareContent;
    en: AftercareContent;
  };
}

export function AftercareWrapper({ data }: AftercareWrapperProps) {
  const { language } = useLanguage();
  const content = data[language];
  
  if (!content) return null;

  return <AftercareSection data={content} />;
}
