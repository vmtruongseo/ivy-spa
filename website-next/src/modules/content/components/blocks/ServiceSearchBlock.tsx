import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { ServiceSearchClient, ServiceItem } from './ServiceSearchClient';
import { Service, Category } from '@/payload-types';

type ServiceSearchBlockProps = {
  heading?: string;
  subheading?: string;
  defaultViewMode?: 'grid' | 'list' | 'card';
};

export const ServiceSearchBlock = async ({
  heading,
  subheading,
  defaultViewMode = 'card',
}: ServiceSearchBlockProps) => {
  const payload = await getPayloadClient();

  // Fetch all services
  const { docs: services } = await payload.find({
    collection: 'services',
    limit: 100, // Fetch reasonable amount
    sort: 'name',
    where: {
      isInternal: {
        not_equals: true,
      },
    },
  });

  // Fetch all categories
  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 50,
    sort: 'name',
  });

  const mappedServices: ServiceItem[] = services.map((s: Service) => ({
    id: s.id,
    name: s.name,
    description: typeof s.description === 'string' ? s.description : '', // Handle Rich Text later if needed
    price: s.price || 0,
    duration: s.duration,
    category: typeof s.category === 'object' && s.category !== null ? (s.category as Category).id : (s.category as string),
    image: typeof s.image === 'object' && s.image?.url ? s.image.url : '',
    slug: s.slug || '',
  }));

  const mappedCategories = categories.map((c: Category) => ({
    id: c.id,
    name: c.name,
    slug: c.slug || '',
  }));

  return (
    <ServiceSearchClient
      heading={heading}
      subheading={subheading}
      defaultViewMode={defaultViewMode}
      services={mappedServices}
      categories={mappedCategories}
    />
  );
};
