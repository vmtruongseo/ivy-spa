import React from 'react';
import ContactLocations from '@/components/contact/ContactLocations';
import { getPayloadClient } from '@/lib/payload';

type ContactLocationsBlockProps = {
  title?: string;
  description?: string;
};

export const ContactLocationsBlock: React.FC<ContactLocationsBlockProps> = async (props) => {
  const payload = await getPayloadClient();
  const { docs: locations } = await payload.find({
    collection: 'locations',
    where: {
      type: {
        equals: 'physical',
      },
    },
    sort: 'order',
    locale: 'all',
  });

  return <ContactLocations locations={locations as any} {...props} />;
};
