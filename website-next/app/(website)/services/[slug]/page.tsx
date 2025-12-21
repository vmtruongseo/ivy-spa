import React from 'react';
import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { SERVICES, CATEGORIES } from '@/data/services';
import { AFTERCARE_DATA } from '@/data/aftercare';
import { ServiceDetail } from '@/components/services/ServiceDetail';
import { ServiceOverview } from '@/components/services/ServiceOverview';
import { ServiceBenefits } from '@/components/services/ServiceBenefits';
import { ServiceProcess } from '@/components/services/ServiceProcess';
import { ServiceFAQ } from '@/components/services/ServiceFAQ';
import { ServiceBeforeAfter } from '@/components/services/ServiceBeforeAfter';
import { ServicePricing } from '@/components/services/ServicePricing';
import { ServiceTechnology } from '@/components/services/ServiceTechnology';
import { ServiceDetailTabs } from '@/components/services/ServiceDetailTabs';
import { AftercareWrapper } from '@/components/services/AftercareWrapper';
import { ServiceDetailBreadcrumb } from '@/components/services/ServiceDetailBreadcrumb';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { RelatedServices } from '@/components/services/RelatedServices';
import { ServiceBottomCTA } from '@/components/services/ServiceBottomCTA';
import { StickyBookingBar } from '@/components/services/StickyBookingBar';
import { getPayloadClient } from '@/lib/payload';
import { Service } from '@/types/service';

import { ServiceReviews } from '@/components/services/ServiceReviews';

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

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'services',
      limit: 100,
      depth: 0,
    });

    if (docs.length > 0) {
      return docs.map((doc: any) => ({
        slug: doc.slug || doc.id,
      }));
    }
  } catch (error) {
    console.error('Error fetching services for static params:', error);
  }

  return SERVICES.filter(s => s.slug).map((service) => ({
    slug: service.slug!,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let service: Service | undefined = SERVICES.find((s) => s.slug === slug || s.id === slug);

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'services',
      where: {
        or: [
          { slug: { equals: slug } },
          { id: { equals: slug } }
        ]
      },
      limit: 1,
      locale: 'all',
    });

    if (docs.length > 0) {
      const doc = docs[0] as any;
      service = {
        id: doc.id,
        categoryId: typeof doc.category === 'object' ? doc.category?.id : doc.category,
        name: doc.name,
        image: doc.image?.url || doc.imageUrl || '',
        duration: doc.duration || 60,
        price: doc.price || 0,
        description: {
          vi: 'Mô tả dịch vụ đang cập nhật...',
          en: 'Service description updating...',
        },
        slug: doc.slug,
        isFree: doc.isFree,
      };
    }
  } catch (error) {
    console.error('Error fetching service metadata:', error);
  }

  if (!service) {
    return {
      title: 'Service Not Found | IVY Beauty & Spa',
    };
  }

  return {
    title: `${service.name.vi} | IVY Beauty & Spa`,
    description: service.description?.vi,
    openGraph: {
      images: [service.image],
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  let service: Service | undefined = SERVICES.find((s) => s.slug === slug);
  let relatedServices: Service[] = [];

  let reviews: any[] = [];
  let galleries: any[] = [];

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'services',
      where: {
        or: [
          { slug: { equals: slug } },
          { id: { equals: slug } }
        ]
      },
      limit: 1,
      locale: 'all',
    });

    if (docs.length > 0) {
      const doc = docs[0] as any;

      // Redirect if slug is different from params (e.g. accessing by ID)
      if (doc.slug && doc.slug !== slug) {
        redirect(`/services/${doc.slug}`);
      }

      service = {
        id: doc.id,
        categoryId: typeof doc.category === 'object' ? doc.category?.id : doc.category,
        name: doc.name,
        image: doc.image?.url || doc.imageUrl || '',
        duration: doc.duration || 60,
        price: doc.price || 0,
        description: {
          vi: extractTextFromLexical(doc.description?.vi) || 'Mô tả dịch vụ đang cập nhật...',
          en: extractTextFromLexical(doc.description?.en) || 'Service description updating...',
        },
        content: doc.content,
        slug: doc.slug,
        isFree: doc.isFree,
        isPopular: doc.isPopular,
        isFirstTimeOnly: doc.isFirstTimeOnly,
        highlights: doc.highlights,
        benefits: doc.benefits,
        process: doc.process,
        faqs: doc.faqs,
      };

      // Fetch reviews for this service
      const { docs: reviewDocs } = await payload.find({
        collection: 'reviews',
        where: {
          and: [
            { service: { equals: service.id } },
            { status: { equals: 'approved' } }
          ]
        },
        limit: 3,
        sort: '-date',
        locale: 'all'
      });

      reviews = reviewDocs.map((r: any) => ({
        id: r.id,
        reviewerName: r.reviewerName,
        rating: r.rating,
        content: r.content,
        date: r.date,
        avatar: r.avatar,
        source: r.source
      }));

      // Fetch galleries for this service
      const { docs: galleryDocs } = await payload.find({
        collection: 'galleries',
        where: {
          service: { equals: service.id }
        },
        limit: 10,
        locale: 'all'
      });
      galleries = galleryDocs;

      // Fetch related services (same category)
      if (service.categoryId) {
        const { docs: relatedDocs } = await payload.find({
          collection: 'services',
          where: {
            and: [
              { category: { equals: service.categoryId } },
              { id: { not_equals: service.id } }
            ]
          },
          limit: 3,
          locale: 'all'
        });

        relatedServices = relatedDocs.map((d: any) => ({
          id: d.id,
          categoryId: typeof d.category === 'object' ? d.category?.id : d.category,
          category: typeof d.category === 'object' ? d.category : undefined,
          name: d.name,
          image: d.image?.url || d.imageUrl || '',
          duration: d.duration || 60,
          price: d.price || 0,
          description: {
            vi: extractTextFromLexical(d.description?.vi),
            en: extractTextFromLexical(d.description?.en)
          },
          slug: d.slug
        }));
      }
    }
  } catch (error) {
    console.error('Error fetching service details:', error);
  }

  if (!service) {
    notFound();
  }

  // Fallback for related services if not fetched from DB
  if (relatedServices.length === 0) {
    relatedServices = SERVICES.filter(s => s.categoryId === service!.categoryId && s.id !== service!.id).slice(0, 3);
  }

  const aftercare = service.aftercareId ? AFTERCARE_DATA[service.aftercareId] : undefined;
  const category = CATEGORIES.find(c => c.id === service?.categoryId);
  const categoryName = category?.name.vi || 'Dịch vụ';
  const categorySlug = category?.slug || category?.id;

  // Ensure service name is properly formatted for ServiceDetail
  // ServiceDetail expects service.name to be { vi: string, en: string }
  // If it's a string (from some legacy data or misconfiguration), we normalize it
  const normalizedService = {
    ...service,
    name: typeof service.name === 'string'
      ? { vi: service.name, en: service.name }
      : service.name
  };

  return (
    <main className="min-h-screen bg-spa-body">
      <ServiceDetailBreadcrumb
        categoryName={categoryName}
        categorySlug={categorySlug}
        serviceName={normalizedService.name.vi}
      />

      <ServiceDetail service={normalizedService} />

      <div id="service-overview">
        <ServiceOverview service={normalizedService} />
      </div>

      <ServiceDetailTabs />

      <ServiceBenefits benefits={normalizedService.benefits} />

      <ServiceProcess process={normalizedService.process} />

      <ServiceTechnology technologies={[]} />

      <ServiceBeforeAfter galleries={galleries} />

      <ServicePricing service={normalizedService} />

      <ServiceReviews reviews={reviews} />

      {aftercare && <AftercareWrapper data={aftercare} />}

      <ServiceFAQ faqs={normalizedService.faqs} />

      <RelatedServices services={relatedServices} currentServiceId={service.id} />

      <ServiceBottomCTA />

      <PreFooterCTA />

      <StickyBookingBar
        serviceName={normalizedService.name.vi}
        price={normalizedService.price}
        serviceId={normalizedService.id}
      />
    </main>
  );
}
