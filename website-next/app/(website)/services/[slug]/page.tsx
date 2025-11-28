import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SERVICES, CATEGORIES } from '@/data/services';
import { AFTERCARE_DATA } from '@/data/aftercare';
import { ServiceDetail } from '@/components/services/ServiceDetail';
import { AftercareWrapper } from '@/components/services/AftercareWrapper';
import { ServiceDetailBreadcrumb } from '@/components/services/ServiceDetailBreadcrumb';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { getPayloadClient } from '@/lib/payload';
import { Service } from '@/types/service';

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
        content: doc.content,
        slug: doc.slug,
        isFree: doc.isFree,
        highlights: doc.highlights,
        benefits: doc.benefits,
        aftercareId: doc.aftercareId,
      };
    }
  } catch (error) {
    console.error('Error fetching service detail:', error);
  }

  if (!service) {
    notFound();
  }

  const aftercare = service.aftercareId ? AFTERCARE_DATA[service.aftercareId] : undefined;
  const category = CATEGORIES.find(c => c.id === service?.categoryId);
  const categoryName = category?.name.vi || 'Dịch vụ';

  return (
    <main className="min-h-screen bg-white pt-20">
      <ServiceDetailBreadcrumb categoryName={categoryName} serviceName={service.name.vi} />
      
      <ServiceDetail 
        service={service} 
      />

      {aftercare && (
        <AftercareWrapper 
          data={aftercare}
        />
      )}

      <PreFooterCTA />
    </main>
  );
}
