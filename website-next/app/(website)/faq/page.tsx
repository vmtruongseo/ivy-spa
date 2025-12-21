import React from 'react';
import { Metadata } from 'next';
import FAQFilterableList from '@/components/faq/FAQFilterableList';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import ContactSection from '@/components/about/ContactSection';
import { getPayloadClient } from '@/lib/payload';
import { FAQItem } from '@/types/faq';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Câu Hỏi Thường Gặp | IVY Beauty & Spa',
  description: 'Giải đáp các thắc mắc thường gặp về dịch vụ, quy trình đặt lịch, thanh toán và chăm sóc sau điều trị tại IVY Beauty & Spa.',
};

// Helper to extract text from Lexical JSON
const extractTextFromLexical = (node: any): string => {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromLexical).join('');
  }
  if (node.root && node.root.children) {
     return node.root.children.map(extractTextFromLexical).join('');
  }
  return '';
};

export default async function FAQPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch FAQ Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'faq',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching faq page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  // Fallback to hardcoded logic
  let faqs: FAQItem[] = [];

  try {
    const { docs } = await payload.find({
      collection: 'faqs',
      limit: 100,
      sort: 'order',
    });

    if (docs.length > 0) {
      faqs = docs.map((doc: any) => {
        // Handle answer which might be RichText (object) or string
        let answerContent = doc.answer;
        
        // If empty, provide a fallback
        if (!answerContent) {
           answerContent = '<p>Nội dung đang được cập nhật.</p>';
        }

        return {
          id: doc.id,
          question: doc.question,
          answer: answerContent,
          category: doc.category,
        };
      });
    }
  } catch (error) {
    console.error('Failed to fetch FAQs:', error);
    // Fallback to default FAQs handled by the component if we pass undefined or empty
    // But FAQAccordion uses DEFAULT_FAQS if items is undefined. 
    // If we pass [], it renders empty list.
    // So if fetch fails, we should probably let it use defaults.
  }

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Câu Hỏi Thường Gặp
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Chúng tôi luôn sẵn sàng giải đáp mọi thắc mắc của bạn để mang lại trải nghiệm dịch vụ tốt nhất.
            </p>
          </div>
        </Container>
      </section>

      {/* FAQ Content */}
      <section className="pb-20">
        <Container>
          <div className="max-w-3xl mx-auto">
            <FAQFilterableList items={faqs.length > 0 ? faqs : []} />
          </div>
        </Container>
      </section>

      <ContactSection />
    </main>
  );
}
