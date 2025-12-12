'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const FAQBlock = ({ block }: { block: any }) => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container max-w-3xl">
        <h2 className="text-3xl font-playfair font-bold mb-8 text-center">{block.title || 'FAQ'}</h2>
        <Accordion type="single" collapsible className="w-full">
          {(block.faqs || []).map((faq: any, index: number) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};
