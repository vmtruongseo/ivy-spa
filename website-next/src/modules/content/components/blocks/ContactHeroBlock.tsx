import React from 'react';
import ContactHero from '@/components/contact/ContactHero';

type ContactHeroBlockProps = {
  heading?: string;
  subheading?: string;
  hotline?: string;
  email?: string;
  facebook?: string;
};

export const ContactHeroBlock: React.FC<ContactHeroBlockProps> = (props) => {
  return <ContactHero {...props} />;
};
