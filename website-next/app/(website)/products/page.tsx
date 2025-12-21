import React from 'react';
import { Metadata } from 'next';
import { ProductsHero } from '@/components/ecommerce/ProductsHero';
import { ProductCategoryGrid } from '@/components/ecommerce/ProductCategoryGrid';
import { ProductsStickyLayout } from '@/components/ecommerce/ProductsStickyLayout';
import { ProductsBreadcrumb } from '@/components/ecommerce/ProductsBreadcrumb';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { PRODUCTS, PRODUCT_CATEGORIES } from '@/data/products';
import { getPayloadClient } from '@/lib/payload';
import { Product, ProductCategory } from '@/types/product';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

// Helper to extract text from Lexical JSON
const extractTextFromLexical = (node: any): string => {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromLexical).join('');
  }
  if (node.root && node.root.children) {
     return node.root.children.map(extractTextFromLexical).join('');
  }
  return '';
};

export const metadata: Metadata = {
  title: 'Sản Phẩm Làm Đẹp | IVY Beauty & Spa',
  description: 'Mua sắm mỹ phẩm, dược mỹ phẩm và thực phẩm chức năng chính hãng tại IVY Beauty & Spa. Chăm sóc vẻ đẹp toàn diện ngay tại nhà.',
};

export default async function ProductsPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Products Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'products',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching products page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  let products: Product[] = PRODUCTS;
  let categories: ProductCategory[] = PRODUCT_CATEGORIES;

  try {
    // Fetch Products
    const { docs: productDocs } = await payload.find({
      collection: 'products',
      depth: 2,
      limit: 100,
      locale: 'all',
    });

    // Fetch Categories
    const { docs: categoryDocs } = await payload.find({
      collection: 'categories',
      where: {
        or: [
          { type: { equals: 'product' } },
          { type: { equals: 'both' } },
        ],
      },
      depth: 1,
      limit: 100,
      locale: 'all',
    });

    if (productDocs.length > 0) {
      products = productDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug,
        name: doc.name,
        category: typeof doc.category === 'object' ? doc.category?.id : doc.category,
        brand: doc.brand || '',
        price: doc.price || 0,
        originalPrice: doc.originalPrice,
        currency: 'VND',
        image: doc.imageUrl || (doc.image?.url ? doc.image.url : '/images/products/placeholder.jpg'),
        images: doc.images?.map((img: any) => img.image?.url || img.url || img) || [],
        description: {
          vi: extractTextFromLexical(doc.description?.vi) || '',
          en: extractTextFromLexical(doc.description?.en) || '',
        },
        shortDescription: doc.shortDescription || { vi: '', en: '' },
        ingredients: doc.ingredients || { vi: '', en: '' },
        howToUse: doc.howToUse || { vi: '', en: '' },
        volume: doc.volume,
        inStock: doc.inStock !== false,
        stockQuantity: doc.stockQuantity || 0,
        rating: 5, // Default
        reviewCount: 0,
        tags: doc.tags?.map((t: any) => t.tag || t.name || t) || [],
        featured: doc.featured || false,
        bestseller: doc.bestseller || false,
        new: doc.new || false,
        benefits: doc.benefits || { vi: [], en: [] },
      }));
    }

    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug || doc.id, // Fallback to ID if slug missing
        name: doc.name,
        icon: doc.icon || 'spa',
        color: '#0ABAB5', // Default color
        description: doc.description || { vi: '', en: '' },
      }));
    }

  } catch (e) {
    console.error("Failed to fetch products from Payload", e);
  }

  return (
    <main className="min-h-screen bg-spa-body">
      <div className="h-20 bg-spa-ink" />
      <ProductsBreadcrumb />
      <ProductsHero />
      {/* <ProductCategoryGrid categories={categories} /> - Removed as it's now integrated in sticky layout or redundant */}
      <ProductsStickyLayout products={products} categories={categories} />
      <PreFooterCTA />
    </main>
  );
}
