import React from 'react';
import FAQAccordion from '@/components/home/FAQAccordion';
import { FAQItem } from '@/types/faq';
import { getPayloadClient } from '@/lib/payload';
import { Container } from '@/components/ui/container';

type FAQBlockProps = {
  heading?: string;
  subheading?: string;
  source?: 'manual' | 'collection';
  questions?: {
    question: string;
    answer: any;
  }[];
  selectedCategories?: string[];
  limit?: number;
};

export const FAQBlock: React.FC<FAQBlockProps> = async (props) => {
  const {
    heading,
    subheading,
    source = 'manual',
    questions,
    selectedCategories,
    limit = 10
  } = props;

  let displayItems: FAQItem[] = [];

  if (source === 'manual' && Array.isArray(questions)) {
    displayItems = questions.map((faq, index) => ({
      id: `manual-${index}`,
      question: faq.question,
      answer: faq.answer,
    }));
  } else if (source === 'collection') {
    try {
      const payload = await getPayloadClient();
      const where: any = {};

      if (selectedCategories && selectedCategories.length > 0) {
        where.category = {
          in: selectedCategories,
        };
      }

      const { docs } = await payload.find({
        collection: 'faqs',
        where,
        limit,
        sort: 'order',
      });

      displayItems = docs.map((doc: any) => ({
        id: doc.id,
        question: doc.question,
        answer: doc.answer,
        category: doc.category,
      }));
    } catch (error) {
      console.error('Error fetching FAQs in FAQBlock:', error);
    }
  }

  if (displayItems.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-ivy-body dark:bg-ivy-body-dark">
      <Container>
        {(heading || subheading) && (
          <div className="text-center mb-12">
            {heading && (
              <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
                {heading}
              </h2>
            )}
            {subheading && (
              <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                {subheading}
              </p>
            )}
          </div>
        )}
        <FAQAccordion items={displayItems} showHeader={false} className="py-0" />
      </Container>
    </section>
  );
};
