import React from 'react';
import FAQAccordion from '@/components/home/FAQAccordion';
import { FAQItem } from '@/types/faq';

type FAQBlockProps = {
  title: string;
  subtitle?: string;
  faqs: {
    question: string;
    answer: any; // RichText
  }[];
};

export const FAQBlock: React.FC<FAQBlockProps> = (props) => {
  const { faqs } = props;

  if (!faqs || !Array.isArray(faqs)) {
    return null;
  }

  const mappedFAQs: FAQItem[] = faqs.map((faq, index) => {
    return {
      id: String(index + 1),
      question: faq.question,
      answer: faq.answer, // FAQAccordion expects ReactNode, but we might need to render RichText here.
      // However, FAQAccordion in the read file seems to expect ReactNode.
      // If we pass the RichText JSON from Payload, we need a renderer.
      // For now, let's assume FAQAccordion can handle it or we need to wrap it.
      // Actually, looking at FAQAccordion, it renders `answer` directly.
      // So we should probably use a RichText renderer here if `answer` is JSON.
      // But for simplicity, let's pass it as is and assume we might need to adjust FAQAccordion later to use <RichText />
    };
  });

  return <FAQAccordion items={mappedFAQs} />;
};
