'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play, Clock, DollarSign, Layers } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

interface CategoryHeroProps {
  category: {
    name: string;
    description: string;
    image: string;
    serviceCount?: number;
    durationRange?: string;
    priceRange?: string;
    minPrice?: number;
    maxPrice?: number;
  };
}

export function CategoryHero({ category }: CategoryHeroProps) {
  const scrollToServices = () => {
    const element = document.getElementById('service-listing');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-12 md:py-20 bg-ivy-body-bg">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[rgba(10,186,181,0.1)] rounded-full text-ivy-primary font-montserrat text-xs font-semibold uppercase tracking-widest mb-6">
              <span className="w-2 h-2 rounded-full bg-ivy-primary"></span>
              Dịch Vụ Nổi Bật
            </div>
            
            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl font-bold text-ivy-ink mb-6 leading-tight">
              {category.name}
            </h1>
            
            <p className="font-futura text-lg text-gray-600 mb-8 leading-relaxed">
              {category.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-t border-b border-gray-100 mb-8">
              <div>
                <div className="font-playfair text-3xl font-bold text-ivy-primary">
                  {category.serviceCount || 0}+
                </div>
                <div className="font-futura text-sm text-gray-500 mt-1">Dịch Vụ</div>
              </div>

              {category.durationRange && (
                <div>
                  <div className="font-playfair text-xl md:text-2xl font-bold text-ivy-primary">
                    {category.durationRange.replace(/[^0-9-]/g, '')}
                  </div>
                  <div className="font-futura text-sm text-gray-500 mt-1">Phút</div>
                </div>
              )}
              
              {category.minPrice !== undefined && category.maxPrice !== undefined ? (
                <div className="col-span-2">
                   <div className="font-playfair text-2xl font-bold text-ivy-primary">
                    {formatCurrency(category.minPrice)} - {formatCurrency(category.maxPrice)}
                  </div>
                  <div className="font-futura text-sm text-gray-500 mt-1">Mức Giá Tham Khảo</div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="font-playfair text-3xl font-bold text-ivy-primary">100%</div>
                    <div className="font-futura text-sm text-gray-500 mt-1">Hài Lòng</div>
                  </div>
                  <div>
                    <div className="font-playfair text-3xl font-bold text-ivy-primary">5.0</div>
                    <div className="font-futura text-sm text-gray-500 mt-1">Đánh Giá</div>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={scrollToServices}
                className="bg-ivy-ink hover:bg-ivy-primary text-white px-8 py-6 rounded-full font-montserrat font-semibold transition-all duration-300"
              >
                Xem Dịch Vụ
              </Button>
              <Button 
                variant="outline"
                className="border-2 border-ivy-primary text-ivy-primary hover:bg-ivy-primary hover:text-white px-8 py-6 rounded-full font-montserrat font-semibold transition-all duration-300"
              >
                <Play className="w-4 h-4 mr-2 fill-current" />
                Xem Video
              </Button>
            </div>
          </div>

          {/* Image Content */}
          <div className="relative">
            <div className="relative aspect-[4/5] md:aspect-square lg:aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={category.image || '/images/placeholder-category.jpg'}
                alt={category.name}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
            </div>

            {/* Floating Badge */}
            <div className="absolute bottom-8 right-8 bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-xl max-w-[200px] hidden md:block">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-spa-primary/10 rounded-full">
                  <ArrowRight className="w-5 h-5 text-spa-primary" />
                </div>
                <span className="font-playfair font-bold text-lg text-spa-ink">Cam Kết</span>
              </div>
              <p className="font-futura text-sm text-gray-600">
                Hiệu quả rõ rệt ngay sau liệu trình đầu tiên
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
