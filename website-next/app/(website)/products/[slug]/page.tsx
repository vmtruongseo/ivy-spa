import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/ecommerce/ProductDetail';
import { ProductDetailBreadcrumb } from '@/components/ecommerce/ProductDetailBreadcrumb';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { PRODUCTS } from '@/data/products';
import { getPayloadClient } from '@/lib/payload';
import { Product } from '@/types/product';

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const mapPayloadToProduct = (doc: any): Product => {
  return {
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    category: typeof doc.category === 'object' ? doc.category?.id : doc.category,
    brand: doc.brand || '',
    price: doc.price || 0,
    originalPrice: doc.originalPrice,
    currency: 'VND',
    image: doc.imageUrl || (doc.image?.url ? doc.image.url : '/images/products/placeholder.jpg'),
    images: doc.images?.map((img: any) => img.url || img) || [],
    description: doc.description || { vi: '', en: '' },
    content: doc.content,
    shortDescription: doc.shortDescription || { vi: '', en: '' },
    ingredients: doc.ingredients || { vi: '', en: '' },
    howToUse: doc.howToUse || { vi: '', en: '' },
    volume: doc.volume,
    inStock: doc.inStock !== false,
    stockQuantity: doc.stockQuantity || 0,
    rating: 5,
    reviewCount: 0,
    tags: doc.tags?.map((t: any) => typeof t === 'object' ? t.name : t) || [],
    featured: doc.featured || false,
    bestseller: doc.bestseller || false,
    new: doc.new || false,
    benefits: doc.benefits || { vi: [], en: [] },
  };
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  let product: Product | null = null;

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'products',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
    });
    if (docs.length > 0) {
      product = mapPayloadToProduct(docs[0]);
    }
  } catch (e) {
    console.error("Error fetching product metadata", e);
  }

  if (!product) {
    product = PRODUCTS.find(p => p.slug === slug) || null;
  }

  if (!product) {
    return {
      title: 'Product Not Found | IVY Beauty & Spa',
    };
  }

  return {
    title: `${product.name.vi} | IVY Beauty & Spa`,
    description: product.shortDescription.vi,
    openGraph: {
      images: [product.image],
    },
  };
}

export async function generateStaticParams() {
  const products = PRODUCTS;
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'products',
      limit: 100,
      select: { slug: true },
    });
    if (docs.length > 0) {
      return docs.map((product) => ({
        slug: product.slug,
      }));
    }
  } catch (e) {
    console.error("Failed to fetch product slugs", e);
  }

  return products.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: Product | null = null;

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'products',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
    });
    if (docs.length > 0) {
      product = mapPayloadToProduct(docs[0]);
    }
  } catch (e) {
    console.error("Error fetching product", e);
  }

  if (!product) {
    product = PRODUCTS.find(p => p.slug === slug) || null;
  }

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-spa-body">
      <div className="h-20 bg-spa-ink" /> {/* Header spacer */}
      <ProductDetailBreadcrumb product={product} />
      <ProductDetail product={product} />
      <PreFooterCTA />
    </main>
  );
}
