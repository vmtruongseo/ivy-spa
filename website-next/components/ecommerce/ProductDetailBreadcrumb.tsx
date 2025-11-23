'use client';

import React from 'react';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';
import { Product } from '@/types/product';

interface ProductDetailBreadcrumbProps {
  product: Product;
}

export function ProductDetailBreadcrumb({ product }: ProductDetailBreadcrumbProps) {
  const { language } = useLanguage();

  return (
    <div className="bg-spa-body border-b border-gray-100">
      <Container>
        <Breadcrumb 
          items={[
            { label: language === 'vi' ? 'Sản phẩm' : 'Products', href: '/products' },
            { label: product.name[language] }
          ]} 
        />
      </Container>
    </div>
  );
}
