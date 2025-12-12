import React from 'react';
import ContactMap from '@/components/contact/ContactMap';

type ContactMapBlockProps = {
  title?: string;
};

export const ContactMapBlock: React.FC<ContactMapBlockProps> = (props) => {
  return <ContactMap {...props} />;
};
