import React from 'react';
import CertificatesCarousel from '@/components/home/CertificatesCarousel';
import { Media } from '@/payload-types';

type CertificatesBlockProps = {
  title: string;
  subtitle?: string;
  certificates: {
    title: string;
    description: string;
    year: string;
    image: Media | string;
    badgeColor?: 'default' | 'gold';
  }[];
};

export const CertificatesBlock: React.FC<CertificatesBlockProps> = (props) => {
  const { certificates } = props;

  if (!certificates || !Array.isArray(certificates)) {
    return null;
  }

  const mappedCertificates = certificates.map((cert, index) => {
    return {
      id: index + 1,
      title: cert.title,
      description: cert.description,
      year: cert.year,
      image: typeof cert.image === 'object' ? cert.image?.url || '' : (cert.image as string) || '',
      icon: null, // Icons are hardcoded in CertificatesCarousel or need mapping
      badgeColor: cert.badgeColor || 'default',
    };
  });

  // CertificatesCarousel currently uses hardcoded CERTIFICATES.
  // We need to modify CertificatesCarousel to accept props.
  // But for now, let's create the wrapper.
  // I will need to update CertificatesCarousel to accept `certificates` prop.
  
  return <CertificatesCarousel certificates={mappedCertificates} />;
};
