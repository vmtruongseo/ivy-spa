'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Media } from '@/payload-types';
import { cn } from '@/lib/utils';

interface AboutBlockProps {
  block: {
    title: string;
    subtitle?: string;
    content: any; // RichText
    image?: Media | string;
    cta?: {
      label: string;
      url: string;
    };
    layout?: 'imageLeft' | 'imageRight';
  };
}

export const AboutBlock = ({ block }: AboutBlockProps) => {
  const isImageRight = block.layout === 'imageRight';

  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        <div className={cn(
          "flex flex-col lg:flex-row items-center gap-12 lg:gap-20",
          isImageRight && "lg:flex-row-reverse"
        )}>
          {/* Image Side */}
          <div className="w-full lg:w-1/2 relative">
            <div className="relative aspect-[4/5] w-full max-w-md mx-auto lg:max-w-none">
              {block.image && (
                <Image
                  src={typeof block.image === 'string' ? block.image : block.image.url || ''}
                  alt={block.title}
                  fill
                  className="object-cover rounded-lg shadow-xl"
                />
              )}
              {/* Decorative elements */}
              <div className="absolute -z-10 top-8 -right-8 w-full h-full border-2 border-ivy-primary/20 rounded-lg" />
            </div>
          </div>

          {/* Content Side */}
          <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
            {block.subtitle && (
              <span className="text-ivy-primary font-medium tracking-widest uppercase text-sm">
                {block.subtitle}
              </span>
            )}
            <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900">
              {block.title}
            </h2>
            <div className="prose prose-lg text-gray-600 font-futura">
              {/* Simple text rendering for now, replace with RichText parser if needed */}
              {typeof block.content === 'string' ? block.content : 'Content goes here...'}
            </div>
            {block.cta && (
              <Button 
                size="lg" 
                className="bg-ivy-primary hover:bg-ivy-primary/90 text-white mt-4"
                asChild
              >
                <a href={block.cta.url}>{block.cta.label}</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
