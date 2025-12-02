'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';

interface FAQItem {
  question: { vi: string; en: string };
  answer: { vi: string; en: string };
}

interface ServiceFAQProps {
  faqs?: FAQItem[];
}

const DEFAULT_FAQS: FAQItem[] = [
  {
    question: { vi: 'Liệu trình này có đau không?', en: 'Is this treatment painful?' },
    answer: { vi: 'Hoàn toàn không đau, khách hàng sẽ cảm thấy thư giãn nhẹ nhàng trong suốt quá trình thực hiện.', en: 'Completely painless, clients will feel gently relaxed throughout the process.' }
  },
  {
    question: { vi: 'Cần bao nhiêu buổi để thấy hiệu quả?', en: 'How many sessions to see results?' },
    answer: { vi: 'Hiệu quả có thể thấy ngay sau buổi đầu tiên. Tuy nhiên, để đạt kết quả tối ưu, chuyên gia khuyên dùng liệu trình 3-5 buổi.', en: 'Results can be seen immediately after the first session. However, for optimal results, experts recommend a course of 3-5 sessions.' }
  },
  {
    question: { vi: 'Có cần nghỉ dưỡng sau khi làm không?', en: 'Is there any downtime?' },
    answer: { vi: 'Không cần nghỉ dưỡng, bạn có thể sinh hoạt và trang điểm bình thường ngay sau khi làm.', en: 'No downtime required, you can resume normal activities and makeup immediately after treatment.' }
  }
];

export function ServiceFAQ({ faqs }: ServiceFAQProps) {
  const { language } = useLanguage();

  const displayFaqs = (faqs && faqs.length > 0) ? faqs : DEFAULT_FAQS;

  return (
    <section className="py-20 bg-gray-50" id="serviceFAQ">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-4">
            {language === 'vi' ? 'Câu Hỏi Thường Gặp' : 'Frequently Asked Questions'}
          </h2>
          <p className="text-gray-600">
            {language === 'vi' 
              ? 'Giải đáp những thắc mắc phổ biến về dịch vụ này' 
              : 'Answers to common questions about this service'}
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {displayFaqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-white border border-gray-100 rounded-sm px-6"
              >
                <AccordionTrigger className="text-left font-medium text-spa-ink hover:text-spa-primary py-4">
                  {faq.question[language]}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 pb-4 leading-relaxed">
                  {faq.answer[language]}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  );
}
