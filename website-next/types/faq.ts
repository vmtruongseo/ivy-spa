import { ReactNode } from 'react';

export interface FAQItem {
  id: string;
  question: string;
  answer: any; // Can be string, ReactNode, or Lexical JSON
  category?: string;
}
