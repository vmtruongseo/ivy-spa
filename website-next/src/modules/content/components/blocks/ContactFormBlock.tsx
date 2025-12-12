import React from 'react';
import ContactForm from '@/components/contact/ContactForm';
import { getPayloadClient } from '@/lib/payload';

type ContactFormBlockProps = {
  title?: string;
  description?: string;
};

export const ContactFormBlock: React.FC<ContactFormBlockProps> = async (props) => {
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

  const { docs: categories } = await payload.find({
    collection: 'categories',
    sort: 'order',
    locale: 'all',
  });

  return <ContactForm locations={locations as any} categories={categories as any} />;
};
