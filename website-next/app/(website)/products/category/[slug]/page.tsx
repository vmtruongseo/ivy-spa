import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductsHero } from '@/components/ecommerce/ProductsHero';
import { ProductsList } from '@/components/ecommerce/ProductsList';
import { ProductsBreadcrumb } from '@/components/ecommerce/ProductsBreadcrumb';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { PRODUCTS, PRODUCT_CATEGORIES } from '@/data/products';
import { getPayloadClient } from '@/lib/payload';
import { Product, ProductCategory } from '@/types/product';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // Try to fetch from Payload first
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      locale: 'vi'
    });
    
    if (docs.length > 0) {
      const category = docs[0];
      return {
        title: `${category.name} | IVY Beauty & Spa`,
        description: extractTextFromLexical(category.description),
      };
    }
  } catch (e) {
    console.error('Error fetching category metadata:', e);
  }

  const category = PRODUCT_CATEGORIES.find(c => c.id === slug);
  
  if (!category) {
    return {
      title: 'Không tìm thấy danh mục',
    };
  }

  return {
    title: `${category.name.vi} | IVY Beauty & Spa`,
    description: category.description.vi,
  };
}

export function generateStaticParams() {
  return PRODUCT_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function ProductCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  
  let category: ProductCategory | undefined;
  let filteredProducts: Product[] = [];
  let allCategories: ProductCategory[] = PRODUCT_CATEGORIES;

  try {
    const payload = await getPayloadClient();
    
    // Fetch Category
    const { docs: catDocs } = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
      locale: 'all'
    });

    if (catDocs.length > 0) {
      const catDoc = catDocs[0];
      category = {
        id: catDoc.id,
        slug: catDoc.slug || catDoc.id,
        name: {
          en: (catDoc.name as any).en || '',
          vi: (catDoc.name as any).vi || ''
        },
        icon: catDoc.icon || 'spa',
        color: '#0ABAB5', // Default brand color
        description: {
          en: extractTextFromLexical((catDoc.description as any).en),
          vi: extractTextFromLexical((catDoc.description as any).vi)
        }
      };

      // Fetch Products for this category
      const { docs: productDocs } = await payload.find({
        collection: 'products',
        where: { category: { equals: catDoc.id } },
        locale: 'all'
      });

      filteredProducts = productDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug,
        name: {
          en: doc.name.en,
          vi: doc.name.vi
        },
        category: category!.id,
        brand: doc.brand || '',
        price: doc.price,
        originalPrice: doc.originalPrice,
        currency: doc.currency || 'CAD',
        image: doc.imageUrl || (doc.image?.url) || '/images/placeholder-product.jpg',
        images: doc.images?.map((img: any) => img.image?.url || img.image) || [],
        description: {
          en: extractTextFromLexical(doc.description.en),
          vi: extractTextFromLexical(doc.description.vi)
        },
        shortDescription: {
          en: doc.shortDescription?.en || '',
          vi: doc.shortDescription?.vi || ''
        },
        inStock: doc.inStock !== false,
        stockQuantity: doc.stockQuantity || 0,
        rating: doc.rating || 5,
        reviewCount: doc.reviewCount || 0,
        tags: doc.tags?.map((t: any) => t.tag) || [],
        featured: doc.featured || false,
        bestseller: doc.bestseller || false,
        new: doc.new || false,
        volume: doc.volume || undefined,
      }));

      // Fetch all categories for the sidebar
      const { docs: allCatDocs } = await payload.find({
        collection: 'categories',
        where: {
          or: [
            { type: { equals: 'product' } },
            { type: { equals: 'both' } }
          ]
        },
        locale: 'all'
      });

      if (allCatDocs.length > 0) {
        allCategories = allCatDocs.map((doc: any) => ({
          id: doc.id,
          slug: doc.slug || doc.id,
          name: {
            en: doc.name.en,
            vi: doc.name.vi
          },
          icon: doc.icon || 'spa',
          color: '#0ABAB5', // Default brand color
          description: {
            en: extractTextFromLexical(doc.description?.en),
            vi: extractTextFromLexical(doc.description?.vi)
          }
        }));
      }
    }
  } catch (e) {
    console.error('Error fetching product category data:', e);
  }

  // Fallback to static data
  if (!category) {
    category = PRODUCT_CATEGORIES.find(c => c.id === slug);
    if (category) {
      const staticCategory = category;
      filteredProducts = PRODUCTS.filter(p => p.category === staticCategory.id);
    }
  }

  if (!category) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-spa-body">
      <div className="h-20 bg-spa-ink" />
      <ProductsBreadcrumb category={category} />
      
      {/* Custom Hero for Category */}
      <div className="bg-spa-ink text-white py-16 md:py-24 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold mb-4">
            {category.name.vi}
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            {category.description.vi}
          </p>
        </div>
        {/* Background Pattern */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-ivy-primary rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-ivy-gold rounded-full blur-3xl" />
        </div>
      </div>

      <ProductsList 
        products={filteredProducts} 
        categories={allCategories} 
        activeCategory={category.id}
      />
      <PreFooterCTA />
    </main>
  );
}
