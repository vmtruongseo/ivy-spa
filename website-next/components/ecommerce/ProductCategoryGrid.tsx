'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { ProductCategory } from '@/types/product';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/utils';
import * as Icons from 'lucide-react';

interface ProductCategoryGridProps {
  categories: ProductCategory[];
}

export function ProductCategoryGrid({ categories }: ProductCategoryGridProps) {
  const { language } = useLanguage();

  return (
    <section className="py-12 bg-white border-b border-gray-100">
      <Container>
        <div className="text-center mb-10">
          <h2 className="font-playfair text-3xl font-bold text-spa-ink mb-3">
            {language === 'vi' ? 'Danh Mục Sản Phẩm' : 'Shop by Category'}
          </h2>
          <p className="text-gray-500 font-futura">
            {language === 'vi' 
              ? 'Tìm kiếm sản phẩm phù hợp với nhu cầu của bạn' 
              : 'Find the perfect products for your needs'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => {
            // Dynamic Icon Component
            const IconComponent = (Icons as any)[category.icon] || Icons.Sparkles;

            return (
              <Link 
                key={category.id}
                href={`/products/category/${category.slug}`} // Using slug for SEO friendly URLs
                className="group flex flex-col items-center text-center p-6 rounded-sm bg-gray-50 hover:bg-white hover:shadow-lg transition-all duration-300 border border-transparent hover:border-gray-100"
              >
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{ 
                    backgroundColor: `${category.color}15`, // 10% opacity
                    color: category.color 
                  }}
                >
                  <IconComponent className="w-8 h-8" />
                </div>
                
                <h3 className="font-playfair font-bold text-spa-ink group-hover:text-spa-primary transition-colors">
                  {category.name[language]}
                </h3>
                
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {category.description[language]}
                </p>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
