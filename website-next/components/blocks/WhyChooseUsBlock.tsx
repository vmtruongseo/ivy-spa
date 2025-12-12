'use client';

import React from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { Media } from '@/payload-types';

interface Feature {
  title: string;
  description: string;
  icon?: Media | string;
}

interface WhyChooseUsBlockProps {
  block: {
    title?: string;
    subtitle?: string;
    description?: string;
    features: Feature[];
    image?: Media | string;
  };
}

export const WhyChooseUsBlock = ({ block }: WhyChooseUsBlockProps) => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Content Side */}
          <div className="w-full lg:w-1/2 space-y-8">
            <div className="space-y-4">
              {block.subtitle && (
                <span className="text-ivy-primary font-medium tracking-widest uppercase text-sm">
                  {block.subtitle}
                </span>
              )}
              <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900">
                {block.title || 'Why Choose Us'}
              </h2>
              {block.description && (
                <p className="text-gray-600 font-futura text-lg">
                  {block.description}
                </p>
              )}
            </div>

            <div className="grid gap-6">
              {block.features?.map((feature, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-6 h-6 text-ivy-primary" />
                  </div>
                  <div>
                    <h3 className="font-playfair text-xl font-bold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 font-futura">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Image Side */}
          <div className="w-full lg:w-1/2">
            <div className="relative aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              {block.image && (
                <Image
                  src={typeof block.image === 'string' ? block.image : block.image.url || ''}
                  alt={block.title || 'Why Choose Us'}
                  fill
                  className="object-cover"
                />
              )}
              {/* Floating Stats Card (Optional - could be added to schema) */}
              <div className="absolute bottom-8 left-8 bg-white p-6 rounded-lg shadow-lg max-w-xs hidden md:block">
                <div className="text-4xl font-bold text-ivy-primary font-playfair mb-1">10+</div>
                <div className="text-gray-600 font-medium">Years of Experience</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
