import { ReactNode } from 'react';

export interface FAQItem {
  id: string;
  question: string;
  answer: ReactNode | string;
  category?: string;
}
