import React from 'react';
import { Service as PayloadService } from '@/payload-types';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Service as AppService } from '@/types/service';
import { mapPayloadToAppService } from '@/src/modules/service-ops/utils/mappers';

type ServiceGridBlockProps = {
  heading?: string;
  description?: string;
  services: (PayloadService | string)[];
};

import { ServiceGridLayout } from '@/components/services/ServiceGridLayout';

import { getFinanceSettings } from '@/src/modules/core/api/getFinanceSettings';

export const ServiceGridBlock = async ({ heading, description, services }: ServiceGridBlockProps) => {
  const financeSettings = await getFinanceSettings();
  const currency = (financeSettings?.currency as any)?.code || 'USD';
  const locale = financeSettings?.locale || 'en-US';

  // Map payload services to AppService type
  const appServices: AppService[] = services.map(service => {
    if (typeof service === 'string') return null;
    return mapPayloadToAppService(service);
  }).filter((s): s is AppService => s !== null);

  return <ServiceGridLayout
    heading={heading}
    description={description}
    services={appServices}
    currency={currency}
    locale={locale}
  />;
};
