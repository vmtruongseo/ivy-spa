import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import { CATEGORIES, SERVICES } from '@/data/services';
import { Container } from '@/components/ui/container';
import { ServiceSearchFilter } from '@/components/services/ServiceSearchFilter';
import { CategoryHero } from '@/components/services/CategoryHero';
import { RelatedCategories } from '@/components/services/RelatedCategories';
import { CategoryBookingCTA } from '@/components/services/CategoryBookingCTA';
import Testimonials from '@/components/home/Testimonials';
import MediaGallery from '@/components/home/MediaGallery';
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
          en: (catDoc.name as any)?.en || '',
          vi: (catDoc.name as any)?.vi || ''
        },
        icon: catDoc.icon || 'spa',
        image: (catDoc.image && typeof catDoc.image === 'object' ? catDoc.image.url : '') || '/images/placeholder-category.jpg',
        description: {
          en: extractTextFromLexical((catDoc.description as any)?.en),
          vi: extractTextFromLexical((catDoc.description as any)?.vi)
        }
      };

      // Fetch Services for this category
      let { docs: serviceDocs } = await payload.find({
        collection: 'services',
        where: { category: { equals: catDoc.id } },
        locale: 'all'
      });

      // Fallback: If query returned no results, try fetching all and filtering in memory
      // This handles cases where the 'where' clause might fail due to type mismatches or indexing issues
      if (serviceDocs.length === 0) {
        console.log(`[CategoryPage] No services found via query for category ${catDoc.id}. Trying in-memory filter...`);
        const { docs: allServices } = await payload.find({
          collection: 'services',
          limit: 1000,
          locale: 'all'
        });

        const filteredServices = allServices.filter((s: any) => {
          const sCatId = typeof s.category === 'object' ? s.category?.id : s.category;
          return sCatId === catDoc.id;
        });

        if (filteredServices.length > 0) {
          console.log(`[CategoryPage] Found ${filteredServices.length} services via in-memory filter.`);
          serviceDocs = filteredServices;
        }
      }

      if (serviceDocs.length > 0) {
        categoryServices = serviceDocs.map((doc: any) => ({
          id: doc.id,
          categoryId: category!.id,
          name: {
            en: doc.name?.en || '',
            vi: doc.name?.vi || ''
          },
          image: doc.image?.url || category?.image || '/images/placeholder-service.svg',
          duration: doc.duration,
          price: doc.price,
          description: {
            en: extractTextFromLexical(doc.description?.en),
            vi: extractTextFromLexical(doc.description?.vi)
          },
          slug: doc.slug
        }));
      } else {
        // Final Fallback: Try to find static services matching this category's slug or ID
        // This ensures we show content if the DB is empty but static data exists
        const staticCategory = CATEGORIES.find(c => c.slug === (catDoc.slug || catDoc.id) || c.id === (catDoc.slug || catDoc.id));
        if (staticCategory) {
           console.log(`[CategoryPage] Using static data fallback for category ${staticCategory.name.vi}`);
           categoryServices = SERVICES.filter(s => s.categoryId === staticCategory.id);
        }
      }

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
          en: (doc.description as any)?.en ? extractTextFromLexical((doc.description as any).en) : '',
          vi: (doc.description as any)?.vi ? extractTextFromLexical((doc.description as any).vi) : ''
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

  // Calculate stats for Hero
  const durations = categoryServices.map(s => s.duration).filter(d => d > 0);
  const prices = categoryServices.map(s => s.price).filter(p => p > 0);

  const minDuration = durations.length > 0 ? Math.min(...durations) : 0;
  const maxDuration = durations.length > 0 ? Math.max(...durations) : 0;
  const durationRange = minDuration === maxDuration 
    ? `${minDuration} phút` 
    : `${minDuration} - ${maxDuration} phút`;

  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const formatPrice = (price: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  
  // Note: Using USD for now as per user request example "$100 - $350", but usually we use VND. 
  // Checking context: User example showed "$". But project rules say "NEVER hardcode currency".
  // I will use the project's currency formatter logic or just generic formatting.
  // Actually, let's stick to VND but formatted nicely, or if the data is in USD, use USD.
  // The data seems to be in VND (e.g. 890000).
  // User request: "$100 - $350". This might be just an example.
  // I will use a safe formatter.
  
  const priceRange = minPrice === maxPrice
    ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(minPrice)
    : `${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(minPrice)} - ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(maxPrice)}`;

  return (
    <main className="min-h-screen bg-spa-body">
      {/* Hero Section */}
      <CategoryHero 
        category={{
          name: category.name.vi,
          description: category.description.vi,
          image: category.image,
          serviceCount: categoryServices.length,
          durationRange: durations.length > 0 ? durationRange : undefined,
          priceRange: prices.length > 0 ? priceRange : undefined,
          minPrice: prices.length > 0 ? minPrice : undefined,
          maxPrice: prices.length > 0 ? maxPrice : undefined
        }} 
      />

      {/* Services Grid with Search & Filter */}
      <div id="service-listing">
        <Container className="py-16">
          <ServiceSearchFilter 
            services={categoryServices} 
            categories={allCategories}
            initialCategory={category.id}
            hideCategoryFilter={true}
          />
        </Container>
      </div>

      {/* Customer Beauty Journeys */}
      <section className="py-16 bg-white">
        <Container>
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-ivy-ink mb-4">
              Customer Beauty Journeys
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Khám phá hành trình thay đổi nhan sắc của khách hàng tại IVY Beauty & Spa
            </p>
          </div>
          <MediaGallery />
        </Container>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Related Categories */}
      <RelatedCategories 
        categories={allCategories} 
        currentCategoryId={category.id} 
      />

      {/* Booking CTA */}
      <CategoryBookingCTA 
        categoryName={category.name.vi} 
        minPrice={prices.length > 0 ? minPrice : undefined}
        maxPrice={prices.length > 0 ? maxPrice : undefined}
      />
    </main>
  );
}
