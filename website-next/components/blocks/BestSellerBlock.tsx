'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Service, Media } from '@/payload-types';

interface BestSellerBlockProps {
  block: {
    title?: string;
    subtitle?: string;
    limit?: number;
    // In a real app, we might fetch these dynamically or pass them in
    services?: (Service | string)[]; 
  };
}

export const BestSellerBlock = ({ block }: BestSellerBlockProps) => {
  // Mock data if no services provided (for preview)
  const services = block.services || [];

  if (services.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div className="max-w-2xl">
            {block.subtitle && (
              <span className="text-ivy-primary font-medium tracking-widest uppercase text-sm block mb-2">
                {block.subtitle}
              </span>
            )}
            <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900">
              {block.title || 'Best Sellers'}
            </h2>
          </div>
          <Button variant="link" className="text-ivy-primary hover:text-ivy-primary/80 p-0 h-auto font-medium" asChild>
            <Link href="/services">View All Services &rarr;</Link>
          </Button>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {services.map((svc, index) => {
              const service = typeof svc === 'string' ? { name: 'Service', slug: '#', price: 0, image: null } : svc;
              const image = service.image as Media;

              return (
                <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                  <Link href={`/services/${service.slug}`} className="group block h-full">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4">
                      {image && (
                        <Image
                          src={image.url || ''}
                          alt={service.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <Button className="w-full bg-white/90 text-black hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          Book Now
                        </Button>
                      </div>
                    </div>
                    <h3 className="font-playfair text-xl font-bold text-gray-900 mb-1 group-hover:text-ivy-primary transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-gray-500 font-montserrat font-medium">
                      From {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price || 0)}
                    </p>
                  </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-12" />
          <CarouselNext className="hidden md:flex -right-12" />
        </Carousel>
      </div>
    </section>
  );
};
