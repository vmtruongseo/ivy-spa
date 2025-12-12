'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from '@/lib/utils';
import { Media } from '@/payload-types';

interface Slide {
  type: 'image' | 'video';
  image?: Media | string;
  videoUrl?: string;
  title: string;
  highlightText?: string;
  description?: string;
  primaryAction?: {
    label: string;
    url: string;
    type: 'link' | 'booking';
  };
  secondaryAction?: {
    label: string;
    url: string;
    type: 'link' | 'booking';
  };
}

interface HeroSliderBlockProps {
  block: {
    slides: Slide[];
  };
}

export const HeroSliderBlock = ({ block }: HeroSliderBlockProps) => {
  if (!block.slides || block.slides.length === 0) return null;

  return (
    <section className="relative w-full h-screen min-h-[600px] overflow-hidden">
      <Carousel className="w-full h-full" opts={{ loop: true }}>
        <CarouselContent className="h-full">
          {block.slides.map((slide, index) => (
            <CarouselItem key={index} className="relative w-full h-full">
              {/* Background */}
              <div className="absolute inset-0 w-full h-full">
                {slide.type === 'image' && slide.image && (
                  <Image
                    src={typeof slide.image === 'string' ? slide.image : slide.image.url || ''}
                    alt={slide.title}
                    fill
                    className="object-cover"
                    priority={index === 0}
                  />
                )}
                {slide.type === 'video' && slide.videoUrl && (
                  <video
                    src={slide.videoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/30" />
              </div>

              {/* Content */}
              <div className="relative z-10 container h-full flex flex-col justify-center items-center text-center text-white px-4">
                <h1 className="font-playfair text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                  {slide.title} <span className="text-ivy-primary italic">{slide.highlightText}</span>
                </h1>
                {slide.description && (
                  <p className="font-futura text-lg md:text-xl max-w-2xl mb-8 opacity-90 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
                    {slide.description}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
                  {slide.primaryAction && (
                    <Button 
                      size="lg" 
                      className="bg-ivy-primary hover:bg-ivy-primary/90 text-white min-w-[160px]"
                      asChild
                    >
                      <a href={slide.primaryAction.url}>{slide.primaryAction.label}</a>
                    </Button>
                  )}
                  {slide.secondaryAction && (
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="bg-transparent border-white text-white hover:bg-white hover:text-black min-w-[160px]"
                      asChild
                    >
                      <a href={slide.secondaryAction.url}>{slide.secondaryAction.label}</a>
                    </Button>
                  )}
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4 border-none bg-white/20 hover:bg-white/40 text-white" />
        <CarouselNext className="right-4 border-none bg-white/20 hover:bg-white/40 text-white" />
      </Carousel>
    </section>
  );
};
