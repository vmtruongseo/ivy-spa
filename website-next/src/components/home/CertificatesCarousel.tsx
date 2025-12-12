'use client';

import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Badge } from '@/components/ui/badge';

interface Certificate {
  id: number;
  title: string;
  description: string;
  year: string;
  image: string;
  badgeColor?: 'default' | 'gold';
}

interface CertificatesCarouselProps {
  items: Certificate[];
}

const CertificatesCarousel: React.FC<CertificatesCarouselProps> = ({ items }) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <Carousel
      opts={{
        align: 'start',
        loop: true,
      }}
      className="w-full max-w-5xl mx-auto"
    >
      <CarouselContent className="-ml-2 md:-ml-4">
        {items.map((cert) => (
          <CarouselItem key={cert.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
            <div className="p-1 h-full">
              <Card className="h-full overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                  <ImageWithFallback
                    src={cert.image}
                    fallbackSrc="/images/placeholder-certificate.jpg"
                    alt={cert.title}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {cert.year && (
                    <Badge 
                      className={`absolute top-3 right-3 ${
                        cert.badgeColor === 'gold' 
                          ? 'bg-yellow-500 hover:bg-yellow-600' 
                          : 'bg-primary hover:bg-primary/90'
                      }`}
                    >
                      {cert.year}
                    </Badge>
                  )}
                </div>
                <CardContent className="p-6 text-center">
                  <h3 className="font-playfair text-lg font-bold mb-2 line-clamp-2">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {cert.description}
                  </p>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="hidden md:block">
        <CarouselPrevious className="-left-12" />
        <CarouselNext className="-right-12" />
      </div>
    </Carousel>
  );
};

export default CertificatesCarousel;
