import React from 'react';
import ServiceMatrix from '@/components/home/ServiceMatrix';
import { ServiceCategory } from '@/types/service';
import { Category as PayloadCategory } from '@/payload-types';
import { mapPayloadToAppCategory, mapPayloadToAppService } from '@/modules/service-ops/utils/mappers';
import { getPayloadClient } from '@/lib/payload';

type ServiceMatrixBlockProps = {
  title: string;
  description?: string;
  categories: {
    relationTo: 'categories';
    value: PayloadCategory | string;
  }[];
  imageAspectRatio?: string;
};

export const ServiceMatrixBlock = async (props: ServiceMatrixBlockProps) => {
  const { categories } = props;
  const payload = await getPayloadClient();

  // If no categories selected, pass empty array to trigger default fallback in component
  let safeCategories = (categories && Array.isArray(categories)) ? categories : [];

  // If no categories provided (or they were deleted), fetch ALL service categories
  if (safeCategories.length === 0) {
    const allCategories = await payload.find({
      collection: 'categories',
      where: {
        type: { equals: 'service' }
      },
      limit: 100,
      sort: 'order',
    });

    safeCategories = allCategories.docs.map(cat => ({
      relationTo: 'categories',
      value: cat
    }));
  }

  const mappedCategories = await Promise.all(safeCategories.map(async (item) => {
    const cat = item.value;
    if (typeof cat !== 'object') return null;

    const appCat = mapPayloadToAppCategory(cat as PayloadCategory);

    // Fetch services for this category
    const services = await payload.find({
      collection: 'services',
      where: {
        category: {
          equals: cat.id
        }
      },
      limit: 100,
      sort: 'price', // Sort by price ascending
    });

    appCat.services = services.docs.map(mapPayloadToAppService);
    return appCat;
  }));

  const validCategories = mappedCategories.filter(Boolean) as ServiceCategory[];

  return <ServiceMatrix categories={validCategories} imageAspectRatio={props.imageAspectRatio} />;
};
