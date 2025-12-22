import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServicesHero } from '@/components/services/ServicesHero';
import { ServicesTabs } from '@/components/services/ServicesTabs';
import { ServiceProcess } from '@/components/services/ServiceProcess';
import { WhyChooseIvy } from '@/components/services/WhyChooseIvy';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { getPayloadClient } from '@/lib/payload';
import { getServiceImage } from '@/lib/image-fallback';
import { Service, ServiceCategory } from '@/types/service';
import { SERVICES, CATEGORIES } from '@/data/services';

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

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
  });

  if (docs.length === 0) {
    return {
      title: 'Category Not Found | IVY Beauty & Spa',
    };
  }

  const category = docs[0];
  const categoryName = typeof category.name === 'string' ? category.name : (category.name as any)?.vi || 'Category';

  return {
    title: `${categoryName} | Dịch Vụ | IVY Beauty & Spa`,
    description: `Khám phá các dịch vụ ${categoryName} chuyên nghiệp tại IVY Beauty & Spa.`,
  };
}

export default async function ServiceCategoryPage({ params }: Props) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;
  const payload = await getPayloadClient();

  // 1. Fetch Category
  const categoryResult = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
    locale: 'all',
  });

  if (!categoryResult.docs.length) {
    notFound();
  }

  const categoryDoc: any = categoryResult.docs[0];

  // 2. Fetch Services for this category
  const servicesResult = await payload.find({
    collection: 'services',
    where: {
      category: { equals: categoryDoc.id },
      isActive: { equals: true }
    },
    depth: 2,
    limit: 100,
    locale: 'all',
  });

  // 3. Transform Data
  let services: Service[] = [];

  if (servicesResult.docs.length > 0) {
    services = servicesResult.docs.map((doc: any) => {
      // Adapt Payload doc to ServiceCategory interface for the helper
      const categoryForHelper = {
        ...(categoryDoc as any),
        image: (categoryDoc as any).imageUrl || (categoryDoc as any).image?.url || '',
        icon: (categoryDoc as any).icon || ''
      } as unknown as ServiceCategory;

      const imageUrl = getServiceImage(doc, categoryForHelper);

      return {
        id: doc.id,
        categoryId: categoryDoc.id,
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

  // Prepare Category object for UI
  const currentCategory: ServiceCategory = {
    id: categoryDoc.id,
    slug: categoryDoc.slug || categoryDoc.id,
    name: categoryDoc.name,
    icon: categoryDoc.icon || 'spa',
    image: categoryDoc.imageUrl || categoryDoc.image?.url || '/images/placeholder-category.svg',
    description: categoryDoc.description || { vi: '', en: '' },
    services: services
  };

  // 4. Fetch Packages (optional, can be filtered if they link to category, but usually global or separate)
  // For now, let's fetch active packages just in case valid for display
  const packageResult = await payload.find({
    collection: 'packages' as any,
    limit: 10,
    where: { isActive: { equals: true } }
  });


  return (
    <main className="min-h-screen bg-spa-body">
      <ServicesHero />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-4 font-playfair">{typeof currentCategory.name === 'object' ? (currentCategory.name as any).vi : currentCategory.name}</h1>
          {/* Optional: Add category description here */}
        </div>
      </div>

      <Suspense fallback={<div className="py-12 text-center">Loading services...</div>}>
        <ServicesTabs
          services={services}
          categories={[currentCategory]}
          packages={packageResult.docs}
          defaultTab="search"
          defaultCategory={currentCategory.id}
        />
      </Suspense>

      <WhyChooseIvy />
      <ServiceProcess />
      <PreFooterCTA />
    </main>
  );
}
