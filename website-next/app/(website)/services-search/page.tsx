import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { ServiceSearchFilter } from '@/components/services/ServiceSearchFilter';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { getPayloadClient } from '@/lib/payload';
import { Service, ServiceCategory } from '@/types/service';
import { SERVICES, CATEGORIES } from '@/data/services';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

// Helper to extract text from Lexical JSON (reused)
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

export const metadata: Metadata = {
  title: 'Tìm Kiếm Dịch Vụ | IVY Beauty & Spa',
  description: 'Tìm kiếm dịch vụ làm đẹp phù hợp với nhu cầu của bạn tại IVY Beauty & Spa.',
};

export default async function ServicesSearchPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Services Search Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'services-search',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching services-search page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  let services: Service[] = SERVICES;
  let categories: ServiceCategory[] = CATEGORIES;

  try {
    const [serviceDocsResult, categoryDocsResult] = await Promise.all([
      // Fetch Services
      payload.find({
        collection: 'services',
        depth: 2,
        limit: 100,
        locale: 'all',
      }),
      // Fetch Categories
      payload.find({
        collection: 'categories',
        depth: 1,
        limit: 100,
        locale: 'all',
        sort: 'order',
      }),
    ]);

    const serviceDocs = serviceDocsResult.docs;
    const categoryDocs = categoryDocsResult.docs;

    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug || doc.id,
        name: doc.name,
        icon: doc.icon || 'spa',
        image: doc.imageUrl || '/images/placeholder-category.svg',
        description: doc.description || { vi: '', en: '' },
      }));
    }

    if (serviceDocs.length > 0) {
      services = serviceDocs.map((doc: any) => {
        const categoryId = typeof doc.category === 'object' ? doc.category?.id : doc.category;
        const categoryDoc = categoryDocs.find((c: any) => c.id === categoryId);
        const categoryImage = (categoryDoc?.image && typeof categoryDoc.image === 'object' ? categoryDoc.image.url : '') || '';

        // Ensure image is never empty
        const imageUrl = doc.image?.url || doc.imageUrl || categoryImage || '/images/placeholder-service.svg';

        return {
          id: doc.id,
          categoryId,
          name: doc.name,
          image: imageUrl || '/images/placeholder-service.svg',
          duration: doc.duration || 60,
          price: doc.price || 0,
          description: {
            vi: extractTextFromLexical(doc.description?.vi) || 'Mô tả dịch vụ đang cập nhật...',
            en: extractTextFromLexical(doc.description?.en) || 'Service description updating...',
          },
          slug: doc.slug,
          isFree: doc.isFree,
          isPopular: doc.isPopular,
          isBestSeller: doc.isBestSeller,
          isFirstTimeOnly: doc.isFirstTimeOnly,
          highlights: doc.highlights?.map((h: any) => ({
            icon: h.icon,
            text: h.text
          })),
          benefits: doc.benefits?.map((b: any) => ({
            icon: b.icon,
            title: b.title,
            description: b.description
          }))
        };
      });
    }
  } catch (error) {
    console.error('Failed to fetch data from Payload:', error);
  }

  return (
    <main className="min-h-screen bg-spa-body pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold mb-4">Tìm Kiếm Dịch Vụ</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Khám phá các liệu trình chăm sóc sắc đẹp chuyên sâu được thiết kế riêng cho bạn.
          </p>
        </div>

        <Suspense fallback={<div className="text-center py-12">Loading search...</div>}>
          <ServiceSearchFilter services={services} categories={categories} />
        </Suspense>
      </div>
      <PreFooterCTA />
    </main>
  );
}
