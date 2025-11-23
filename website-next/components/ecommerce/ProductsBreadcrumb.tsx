'use client';

import React from 'react';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';
import { ProductCategory, Product } from '@/types/product';

interface ProductsBreadcrumbProps {
  category?: ProductCategory;
  product?: Product;
}

export function ProductsBreadcrumb({ category, product }: ProductsBreadcrumbProps) {
  const { language } = useLanguage();

  const items = [
    { label: language === 'vi' ? 'Sản phẩm' : 'Products', href: '/products' }
  ];

  if (category) {
    items.push({
      label: typeof category.name === 'string' ? category.name : (language === 'vi' ? category.name.vi : category.name.en),
      href: `/products/category/${category.id}` // Or slug if available
    });
  }

  if (product) {
    // If product has category, we might want to add it too, but for now let's just add product
    // Or if product is passed, maybe category is also passed?
    // Let's assume if product is passed, we just show product name
    items.push({
      label: language === 'vi' ? product.name.vi : product.name.en,
      href: `/products/${product.slug}`
    });
  }

  return (
    <div className="bg-spa-body border-b border-gray-100">
      <Container>
        <Breadcrumb 
          items={items} 
        />
      </Container>
    </div>
  );
}
