import React from 'react';
import ContactSection from '@/components/about/ContactSection';

type ContactSectionBlockProps = {
    // Add props if we want to make the content dynamic in the future
    // For now, it matches the hardcoded design requirements
};

export const ContactSectionBlock: React.FC<ContactSectionBlockProps> = () => {
    return <ContactSection />;
};
