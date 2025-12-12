import React from 'react';
import AboutSection from '@/components/home/AboutSection';

type AboutBlockProps = {
  badge?: string;
  title?: string;
  subtitle?: string;
  description1?: string;
  description2?: string;
  stats?: {
    value: string;
    label: string;
  }[];
};

export const AboutBlock: React.FC<AboutBlockProps> = (props) => {
  return <AboutSection data={props} />;
};
