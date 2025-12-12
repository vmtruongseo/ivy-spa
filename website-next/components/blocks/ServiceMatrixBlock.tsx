'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Category } from '@/payload-types';

interface ServiceMatrixBlockProps {
  block: {
    title?: string;
    description?: string;
    categories: (Category | string)[];
  };
}

export const ServiceMatrixBlock = ({ block }: ServiceMatrixBlockProps) => {
  if (!block.categories || block.categories.length === 0) return null;

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-playfair text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            {block.title || 'Our Services'}
          </h2>
          {block.description && (
            <p className="text-gray-600 font-futura text-lg">
              {block.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {block.categories.map((cat, index) => {
            const category = typeof cat === 'string' ? { name: 'Unknown', slug: '#', description: '' } : cat;
            return (
              <Link 
                key={index} 
                href={`/services/category/${category.slug}`}
                className="group"
              >
                <Card className="h-full border-none shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden bg-white">
                  <CardContent className="p-8 flex flex-col h-full">
                    <div className="mb-6">
                      <div className="w-12 h-12 bg-ivy-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-ivy-primary transition-colors duration-300">
                        {/* Icon placeholder */}
                        <div className="w-6 h-6 bg-ivy-primary group-hover:bg-white mask-icon" />
                      </div>
                      <h3 className="font-playfair text-2xl font-bold text-gray-900 mb-2 group-hover:text-ivy-primary transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-gray-600 font-futura line-clamp-3">
                        {category.description}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center text-ivy-primary font-medium group-hover:translate-x-2 transition-transform duration-300">
                      Explore Services <ArrowRight className="ml-2 w-4 h-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary hover:text-white" asChild>
            <Link href="/services">View All Services</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
