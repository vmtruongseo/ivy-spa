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

  console.log('[ServiceMatrixBlock] Input categories:', categories?.length || 0);

  // Helper function to fetch all service categories
  const fetchAllServiceCategories = async () => {
    console.log('[ServiceMatrixBlock] Fetching all service categories from database...');
    const allCategories = await payload.find({
      collection: 'categories',
      limit: 100,
      sort: 'order',
    });

    // Filter to only include service-related categories (type: service, both, or undefined/null)
    const serviceCategories = allCategories.docs.filter(cat => {
      const catType = cat.type as string | null | undefined;
      return !catType || catType === 'service' || catType === 'both';
    });

    console.log('[ServiceMatrixBlock] Found', serviceCategories.length, 'service categories');
    return serviceCategories;
  };

  // Helper function to process a category and fetch its services
  const processCategory = async (cat: PayloadCategory): Promise<ServiceCategory | null> => {
    try {
      const appCat = mapPayloadToAppCategory(cat);

      // Fetch services for this category
      const services = await payload.find({
        collection: 'services',
        where: {
          category: {
            equals: cat.id
          }
        },
        limit: 100,
        sort: 'price',
      });

      appCat.services = services.docs.map(mapPayloadToAppService);
      console.log(`[ServiceMatrixBlock] Category "${appCat.name.vi}" has ${appCat.services.length} services`);
      return appCat;
    } catch (e) {
      console.log('[ServiceMatrixBlock] Failed to process category:', cat.id, e);
      return null;
    }
  };

  let validCategories: ServiceCategory[] = [];

  // Case 1: No categories provided - fetch all
  if (!categories || !Array.isArray(categories) || categories.length === 0) {
    const allCats = await fetchAllServiceCategories();
    const processed = await Promise.all(allCats.map(processCategory));
    validCategories = processed.filter(Boolean) as ServiceCategory[];
  } else {
    // Case 2: Categories provided - try to resolve them
    const resolvedCategories = await Promise.all(
      categories.map(async (item: any) => {
        // Handle plain string ID
        const catId = typeof item === 'string' ? item : item?.value;

        if (typeof catId === 'string') {
          try {
            return await payload.findByID({
              collection: 'categories',
              id: catId,
            });
          } catch (e) {
            console.log('[ServiceMatrixBlock] Category not found (stale ID):', catId);
            return null;
          }
        } else if (catId && typeof catId === 'object') {
          // Already a populated category object
          return catId as PayloadCategory;
        }
        return null;
      })
    );

    const foundCategories = resolvedCategories.filter(Boolean) as PayloadCategory[];
    console.log('[ServiceMatrixBlock] Resolved categories:', foundCategories.length, 'of', categories.length);

    // If all saved categories are stale/not found, fall back to fetching all
    if (foundCategories.length === 0) {
      console.log('[ServiceMatrixBlock] All saved categories are stale, fetching all from database...');
      const allCats = await fetchAllServiceCategories();
      const processed = await Promise.all(allCats.map(processCategory));
      validCategories = processed.filter(Boolean) as ServiceCategory[];
    } else {
      // Process found categories
      const processed = await Promise.all(foundCategories.map(processCategory));
      validCategories = processed.filter(Boolean) as ServiceCategory[];
    }
  }

  console.log('[ServiceMatrixBlock] Total valid categories:', validCategories.length);

  return <ServiceMatrix categories={validCategories} imageAspectRatio={props.imageAspectRatio} />;
};
