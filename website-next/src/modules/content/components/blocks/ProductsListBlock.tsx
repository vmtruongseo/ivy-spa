import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { ProductsStickyLayout } from '@/components/ecommerce/ProductsStickyLayout';
import { Product, ProductCategory } from '@/types/product';

export const ProductsListBlock = async () => {
  const payload = await getPayloadClient();

  // Fetch Categories
  const { docs: categoryDocs } = await payload.find({
    collection: 'categories',
    where: {
      type: {
        equals: 'product',
      },
    },
    limit: 100,
    sort: 'order',
    locale: 'all',
  });

  const categories: ProductCategory[] = categoryDocs.map((doc: any) => ({
    id: doc.id,
    slug: doc.slug || doc.id,
    name: {
      vi: doc.name?.vi || doc.name || '',
      en: doc.name?.en || doc.name || '',
    },
    description: {
      vi: doc.description?.vi || '',
      en: doc.description?.en || '',
    },
    image: doc.image?.url || '',
    icon: doc.icon || '',
    color: '#0ABAB5', // Default to primary color
    count: 0,
  }));

  // Fetch Products
  const { docs: productDocs } = await payload.find({
    collection: 'products',
    limit: 1000,
    locale: 'all',
  });

  const products: Product[] = productDocs.map((doc: any) => ({
    id: doc.id,
    slug: doc.slug || doc.id,
    name: {
      vi: doc.name?.vi || doc.name || '',
      en: doc.name?.en || doc.name || '',
    },
    category: typeof doc.category === 'object' ? doc.category?.id : doc.category,
    brand: doc.brand || '',
    price: doc.price,
    originalPrice: doc.originalPrice,
    currency: 'VND',
    image: doc.image?.url || '',
    images: doc.gallery?.map((img: any) => img.image?.url).filter(Boolean) || [],
    description: {
      vi: '', // RichText handling is complex, skipping for list view
      en: '',
    },
    shortDescription: {
      vi: doc.shortDescription?.vi || '',
      en: doc.shortDescription?.en || '',
    },
    inStock: (doc.stock || 0) > 0,
    stockQuantity: doc.stock || 0,
    rating: 5,
    reviewCount: 0,
    tags: [],
    featured: false,
    bestseller: false,
    new: false,
  }));

  return <ProductsStickyLayout products={products} categories={categories} />;
};
