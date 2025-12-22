import React from 'react';
import BestSellerServices from '@/components/home/BestSellerServices';
import { Service } from '@/types/service';
import { Media, Service as PayloadService } from '@/payload-types';
import { mapPayloadToAppService } from '@/src/modules/service-ops/utils/mappers';

type BestSellerBlockProps = {
  title: string;
  subtitle?: string;
  services: {
    relationTo: 'services';
    value: PayloadService | string;
  }[];
};

export const BestSellerBlock: React.FC<BestSellerBlockProps> = (props) => {
  const { services } = props;

  if (!services || !Array.isArray(services)) {
    return null;
  }

  // Map Payload services to the Service type expected by BestSellerServices
  const mappedServices: Service[] = services.map((item) => {
    const service = item.value;
    if (typeof service !== 'object') return null;
    return mapPayloadToAppService(service as PayloadService);
  }).filter(Boolean) as Service[];

  return <BestSellerServices services={mappedServices} title={props.title} subtitle={props.subtitle} />;
};
