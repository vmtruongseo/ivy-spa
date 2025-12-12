import React from 'react';
import { PricingTable } from '@/components/services/PricingTable';
import { Container } from '@/components/ui/container';
import { getPayloadClient } from '@/lib/payload';
import { Service as PayloadService, Category as PayloadCategory, Media } from '@/payload-types';
import { Service, ServiceCategory } from '@/types/service';

type PricingBlockProps = {
  title?: string;
  description?: string;
  manualCategories?: ServiceCategory[];
  manualServices?: Service[];
};

export const PricingBlock = async (props: PricingBlockProps) => {
  const { title, description, manualCategories, manualServices } = props;

  let services: Service[] = [];
  let categories: ServiceCategory[] = [];

  if (manualCategories && manualServices) {
    categories = manualCategories;
    services = manualServices;
  } else {
    const payload = await getPayloadClient();
    
    // Fetch Categories
    const { docs: categoryDocs } = await payload.find({
      collection: 'categories',
      sort: 'order',
      limit: 50,
    });

    // Fetch Services
    const { docs: serviceDocs } = await payload.find({
      collection: 'services',
      limit: 200,
      where: {
        isInternal: {
          not_equals: true,
        },
      },
    });

    // Map Categories
    categories = categoryDocs.map((c: PayloadCategory) => ({
      id: c.id,
      name: {
        en: c.name,
        vi: c.name,
      },
      slug: c.slug,
      icon: c.icon || 'sparkles',
      image: typeof c.image === 'object' && (c.image as Media)?.url ? (c.image as Media).url! : '',
      description: {
        en: c.description || '',
        vi: c.description || '',
      },
      order: c.order || 99,
    }));

    // Map Services
    services = serviceDocs.map((s: PayloadService) => ({
      id: s.id,
      categoryId: typeof s.category === 'object' && s.category ? (s.category as PayloadCategory).id : (s.category as string),
      name: {
        en: s.name,
        vi: s.name,
      },
      price: s.price,
      duration: s.duration,
      image: typeof s.image === 'object' && (s.image as Media)?.url ? (s.image as Media).url! : '',
      description: {
        en: '', // Rich text handling needed
        vi: '',
      },
      slug: s.slug || '',
      isFree: s.isFree || false,
      isPopular: s.isPopular || false,
    }));
  }

  return (
    <section className="py-20">
      <Container>
        <div className="text-center mb-12">
          {title && (
            <h2 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-6">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              {description}
            </p>
          )}
        </div>
        <PricingTable services={services} categories={categories} />
      </Container>
    </section>
  );
};
