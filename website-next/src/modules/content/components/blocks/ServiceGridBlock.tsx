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

export const ServiceGridBlock: React.FC<ServiceGridBlockProps> = ({ heading, description, services }) => {
  return (
    <section className="py-16 md:py-24 bg-ivy-bg">
      <div className="container">
        {heading && <h2 className="font-playfair text-3xl md:text-4xl font-bold text-center mb-4">{heading}</h2>}
        {description && <p className="text-center text-gray-600 max-w-2xl mx-auto mb-12">{description}</p>}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services?.map((service, index) => {
             if (typeof service === 'string') return null;
             const appService = mapPayloadToAppService(service);
             return <ServiceCard key={service.id || index} service={appService} />;
          })}
        </div>
      </div>
    </section>
  );
};
