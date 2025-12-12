import React from 'react';
import { Media } from '@/payload-types';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

type HeroBlockProps = {
  heading: string;
  subheading?: string;
  backgroundImage: Media | string;
};

export const HeroBlock: React.FC<HeroBlockProps> = ({ heading, subheading, backgroundImage }) => {
  const imageUrl = typeof backgroundImage === 'object' ? backgroundImage?.url : backgroundImage;

  return (
    <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center text-white overflow-hidden">
      {imageUrl && (
        <div className="absolute inset-0 z-0">
           <ImageWithFallback
              src={imageUrl}
              fallbackSrc="/images/placeholder-hero.svg"
              alt={heading}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/40" />
        </div>
      )}
      <div className="container relative z-10 text-center">
        <h1 className="font-playfair text-4xl md:text-6xl font-bold mb-4">{heading}</h1>
        {subheading && <p className="font-futura text-lg md:text-xl max-w-2xl mx-auto">{subheading}</p>}
      </div>
    </section>
  );
};
