import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { ServicesHero } from '@/components/services/ServicesHero';
import { ServicesTabs } from '@/components/services/ServicesTabs';
import { ServiceProcess } from '@/components/services/ServiceProcess';
import { WhyChooseIvy } from '@/components/services/WhyChooseIvy';
import BestSellerServices from '@/components/home/BestSellerServices';
import Testimonials from '@/components/home/Testimonials';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { getPayloadClient } from '@/lib/payload';
import { getServiceImage } from '@/lib/image-fallback';
import { Service, ServiceCategory } from '@/types/service';
import { Review } from '@/types/review';
import { SERVICES, CATEGORIES } from '@/data/services';
import { RenderBlocks } from "@/modules/content/components/RenderBlocks";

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

export const metadata: Metadata = {
  title: 'Danh Mục Dịch Vụ | IVY Beauty & Spa',
  description: 'Dịch vụ làm đẹp chuyên sâu tại IVY Beauty & Spa - Chăm sóc da, điều trị da, body, phun xăm, nối mi, thư giãn với công nghệ Hàn Quốc.',
};

export default async function ServicesPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Services Page from 'Pages' collection
  let servicesPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'services',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      servicesPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching services page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (servicesPage && servicesPage.layout && servicesPage.layout.length > 0) {
    return (
      <main className="min-h-screen bg-spa-body">
        <RenderBlocks layout={servicesPage.layout} />
      </main>
    );
  }

  // 2. Fallback to Hardcoded Layout
  let services: Service[] = SERVICES;
  let categories: ServiceCategory[] = CATEGORIES;
  let reviews: Review[] = [];
  let packages: any[] = [];

  try {
    const [serviceDocsResult, categoryDocsResult, reviewDocsResult, packageDocsResult] = await Promise.all([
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
        where: {
          or: [
            {
              type: {
                equals: 'service',
              },
            },
            {
              type: {
                equals: 'both',
              },
            },
          ],
        },
      }),
      // Fetch Reviews
      payload.find({
        collection: 'reviews',
        depth: 1,
        limit: 10,
        sort: '-createdAt',
        where: {
          status: {
            equals: 'approved',
          },
        },
      }),
      // Fetch Packages
      payload.find({
        collection: 'packages' as any,
        limit: 100,
        where: {
            isActive: { equals: true }
        }
      })
    ]);

    const serviceDocs = serviceDocsResult.docs;
    const categoryDocs = categoryDocsResult.docs;
    const reviewDocs = reviewDocsResult.docs;
    const packageDocs = packageDocsResult.docs;

    if (serviceDocs.length > 0) {
      services = serviceDocs.map((doc: any) => {
        const categoryId = typeof doc.category === 'object' ? doc.category?.id : doc.category;
        const categoryDoc = categoryDocs.find((c: any) => c.id === categoryId);
        
        // Adapt Payload doc to ServiceCategory interface for the helper
        const categoryForHelper = categoryDoc ? {
            ...(categoryDoc as any),
            image: (categoryDoc as any).imageUrl || (categoryDoc as any).image?.url || '',
            icon: (categoryDoc as any).icon || ''
        } as unknown as ServiceCategory : undefined;

        // Use centralized fallback logic
        const imageUrl = getServiceImage(doc, categoryForHelper);

        return {
          id: doc.id,
          categoryId,
          name: doc.name,
          image: imageUrl,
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

    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug || doc.id,
        name: doc.name,
        icon: doc.icon || 'spa',
        image: doc.imageUrl || doc.image?.url || '/images/placeholder-category.svg', // Fallback for category image
        description: doc.description || { vi: '', en: '' },
        services: services.filter(s => s.categoryId === doc.id)
      })).filter((cat: ServiceCategory) => cat.services && cat.services.length > 0);
    }

    if (reviewDocs.length > 0) {
      reviews = reviewDocs.map((doc: any) => ({
        id: doc.id,
        reviewerId: doc.id, // Mock ID
        reviewerName: { vi: doc.reviewerName, en: doc.reviewerName },
        reviewerAvatar: doc.reviewerAvatar?.url || '',
        rating: doc.rating,
        serviceName: { vi: doc.serviceName || 'Dịch vụ', en: doc.serviceName || 'Service' },
        title: { vi: 'Đánh giá', en: 'Review' },
        content: { vi: doc.content, en: doc.content },
        date: doc.createdAt,
        platform: doc.platform,
        verified: true,
        helpful: 0,
      }));
    }

    if (packageDocs.length > 0) {
        packages = packageDocs;
    }
  } catch (error) {
    console.error('Failed to fetch data from Payload:', error);
    // Fallback to static data is already set
  }

  return (
    <main className="min-h-screen bg-spa-body">
      <ServicesHero />
      <BestSellerServices services={services} categories={categories} />
      <Suspense fallback={<div className="py-12 text-center">Loading services...</div>}>
        <ServicesTabs services={services} categories={categories} packages={packages} />
      </Suspense>
      <WhyChooseIvy />
      <Testimonials reviews={reviews.length > 0 ? reviews : undefined} />
      <ServiceProcess />
      <PreFooterCTA />
    </main>
  );
}
