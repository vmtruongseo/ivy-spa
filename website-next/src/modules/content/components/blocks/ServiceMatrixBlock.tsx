import React from 'react';
import ServiceMatrix from '@/components/home/ServiceMatrix';
import { ServiceCategory } from '@/types/service';
import { Category as PayloadCategory } from '@/payload-types';
import { mapPayloadToAppCategory } from '@/src/modules/service-ops/utils/mappers';

type ServiceMatrixBlockProps = {
  title: string;
  description?: string;
  categories: {
    relationTo: 'categories';
    value: PayloadCategory | string;
  }[];
};

export const ServiceMatrixBlock: React.FC<ServiceMatrixBlockProps> = (props) => {
  const { categories } = props;

  // If no categories selected, pass empty array to trigger default fallback in component
  const safeCategories = (categories && Array.isArray(categories)) ? categories : [];

  const mappedCategories: ServiceCategory[] = safeCategories.map((item) => {
    const cat = item.value;
    if (typeof cat !== 'object') return null;
    return mapPayloadToAppCategory(cat as PayloadCategory);
  }).filter(Boolean) as ServiceCategory[];

  return <ServiceMatrix categories={mappedCategories} />;
};
