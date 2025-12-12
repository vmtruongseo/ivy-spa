import React from 'react';
import MediaGallery from '@/components/home/MediaGallery';
import { Media } from '@/payload-types';

type GalleryBlockProps = {
  heading?: string;
  images?: {
    image: string | Media;
    caption?: string;
  }[];
};

export const GalleryBlock: React.FC<GalleryBlockProps> = (props) => {
  const facilities = props.images?.map((item, index) => {
    const imageUrl = typeof item.image === 'string' ? item.image : item.image?.url || '';
    return {
      id: index,
      image: imageUrl,
      title: item.caption || '',
    };
  }) || [];

  return <MediaGallery facilities={facilities.length > 0 ? facilities : undefined} />;
};
