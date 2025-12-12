import React from 'react';
import ContactAlternative from '@/components/contact/ContactAlternative';

type ContactAlternativeBlockProps = {
  title?: string;
};

export const ContactAlternativeBlock: React.FC<ContactAlternativeBlockProps> = (props) => {
  return <ContactAlternative {...props} />;
};
