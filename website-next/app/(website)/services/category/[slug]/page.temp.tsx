import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import { CATEGORIES, SERVICES } from '@/data/services';
import { Container } from '@/components/ui/container';
import { ServiceGrid } from '@/components/services/ServiceGrid';
import { CategoryHero } from '@/components/services/CategoryHero';
import { RelatedCategories } from '@/components/services/RelatedCategories';
import { CategoryBookingCTA } from '@/components/services/CategoryBookingCTA';
import Testimonials from '@/components/home/Testimonials';
import { getPayloadClient } from '@/lib/payload';
import { Service, ServiceCategory } from '@/types/service';

interface CategoryPageProps {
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

export async function generateStaticParams() {
  // Fallback to static data for build time if DB not available
  return CATEGORIES.map((category) => ({
    slug: category.id,
  }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // Try to fetch from Payload first
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'categories',
      where: { 
        or: [
          { slug: { equals: slug } },
          { id: { equals: slug } }
        ]
      },
      locale: 'vi'
    });
    
    if (docs.length > 0) {
      const category = docs[0];
      
      // Fetch top services for metadata
      const { docs: serviceDocs } = await payload.find({
        collection: 'services',
        where: { category: { equals: category.id } },
        locale: 'vi',
        limit: 3
      });
      
      const serviceNames = serviceDocs.map((s: any) => s.name).join(', ');
      const title = serviceNames 
        ? `${category.name} - ${serviceNames} | IVY Beauty & Spa`
        : `${category.name} | IVY Beauty & Spa`;

      return {
        title: title,
        description: extractTextFromLexical(category.description),
      };
    }
  } catch (e) {
    console.error('Error fetching category metadata:', e);
  }

  // Fallback to static data
  const category = CATEGORIES.find((c) => c.id === slug);

  if (!category) {
    return {
      title: 'Category Not Found',
    };
  }

  return {
    title: `${category.name.vi} | IVY Beauty & Spa`,
    description: category.description.vi,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  
  let category: ServiceCategory | undefined;
  let categoryServices: Service[] = [];
  let allCategories: ServiceCategory[] = [];
  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  try {
    const payload = await getPayloadClient();
    
    // Fetch Category
    const { docs: catDocs } = await payload.find({
      collection: 'categories',
      where: { 
        or: [
          { slug: { equals: slug } },
          { id: { equals: slug } }
        ]
      },
      locale: 'all'
    });

    if (catDocs.length > 0) {
      const catDoc = catDocs[0];
      
      // Redirect if slug is different from params (e.g. accessing by ID)
      if (catDoc.slug && catDoc.slug !== slug) {
        redirect(`/services/category/${catDoc.slug}`);
      }

      category = {
        id: catDoc.id,
        slug: catDoc.slug || catDoc.id,
        name: {
          en: (catDoc.name as any).en || '',
          vi: (catDoc.name as any).vi || ''
        },
        icon: catDoc.icon || 'spa',
        image: (catDoc.image && typeof catDoc.image === 'object' ? catDoc.image.url : '') || '/images/placeholder-category.jpg',
        description: {
          en: extractTextFromLexical((catDoc.description as any).en),
          vi: extractTextFromLexical((catDoc.description as any).vi)
        }
      };

      // Fetch Services for this category
      const { docs: serviceDocs } = await payload.find({
        collection: 'services',
        where: { category: { equals: catDoc.id } },
        locale: 'all',
        limit: 100,
        depth: 0 // Ensure category is ID
      });

      // Calculate prices
      const prices = serviceDocs
        .map((s: any) => s.price)
        .filter((p: any) => typeof p === 'number');
      
      if (prices.length > 0) {
        minPrice = Math.min(...prices);
        maxPrice = Math.max(...prices);
      }

      categoryServices = serviceDocs.map((doc: any) => ({
        id: doc.id,
        categoryId: category!.id,
        name: {
          en: doc.name.en,
          vi: doc.name.vi
        },
        image: doc.image?.url || category?.image || '/images/placeholder-service.svg',
        duration: doc.duration,
        price: doc.price,
        description: {
          en: extractTextFromLexical(doc.description.en),
          vi: extractTextFromLexical(doc.description.vi)
        },
        slug: doc.slug
      }));

      // Fetch all categories for "Related Categories"
      const { docs: allCatDocs } = await payload.find({
        collection: 'categories',
        limit: 100,
        locale: 'all'
      });

      allCategories = allCatDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug || doc.id,
        name: {
          en: (doc.name as any).en || '',
          vi: (doc.name as any).vi || ''
        },
        icon: doc.icon || 'spa',
        image: (doc.imageUrl as string) || '',
        description: {
          en: extractTextFromLexical((doc.description as any).en),
          vi: extractTextFromLexical((doc.description as any).vi)
        }
      }));
    }
  } catch (e) {
    console.error('Error fetching category data:', e);
  }

  // Fallback to static data if Payload fetch failed or returned nothing
  if (!category) {
    category = CATEGORIES.find((c) => c.id === slug);
    if (category) {
      const staticCategory = category; // Create a stable reference
      categoryServices = SERVICES.filter((service) => service.categoryId === staticCategory.id);
      allCategories = CATEGORIES;
    }
  }

  if (!category) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-spa-body">
      {/* Hero Section */}
      <CategoryHero 
        category={{
          name: category.name.vi,
          description: category.description.vi,
          image: category.image,
          serviceCount: categoryServices.length,
          minPrice: minPrice,
          maxPrice: maxPrice
        }} 
      />

      {/* Services Grid */}
      <div id="service-listing">
        <Container className="py-16">
          {categoryServices.length > 0 ? (
            <ServiceGrid services={categoryServices} />
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-gray-500 font-futura">
                Chưa có dịch vụ nào trong danh mục này.
              </p>
            </div>
          )}
        </Container>
      </div>

      <CategoryBookingCTA categoryName={category.name.vi} />

      <RelatedCategories categories={allCategories} />

      <Testimonials />
    </main>
  );
}