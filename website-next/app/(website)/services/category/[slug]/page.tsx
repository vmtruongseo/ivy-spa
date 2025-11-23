import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { CATEGORIES, SERVICES } from '@/data/services';
import { Container } from '@/components/ui/container';
import { ServiceGrid } from '@/components/services/ServiceGrid';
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
        id: catDoc.slug || catDoc.id,
        name: {
          en: (catDoc.name as any).en || '',
          vi: (catDoc.name as any).vi || ''
        },
        icon: catDoc.icon || 'spa',
        image: (catDoc.imageUrl as string) || '/images/placeholder-category.jpg',
        description: {
          en: extractTextFromLexical((catDoc.description as any).en),
          vi: extractTextFromLexical((catDoc.description as any).vi)
        }
      };

      // Fetch Services for this category
      const { docs: serviceDocs } = await payload.find({
        collection: 'services',
        where: { category: { equals: catDoc.id } },
        locale: 'all'
      });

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
    }
  }

  if (!category) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <section className="relative h-[40vh] min-h-[300px] flex items-center justify-center overflow-hidden">
        <Image
          src={category.image || '/images/placeholder-category.jpg'}
          alt={category.name.vi}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <Container className="relative z-10 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold mb-4">
            {category.name.vi}
          </h1>
          <p className="text-lg md:text-xl font-light max-w-2xl mx-auto opacity-90">
            {category.description.vi}
          </p>
        </Container>
      </section>

      {/* Services Grid */}
      <Container className="py-16">
        <ServiceGrid services={categoryServices} />
      </Container>
    </main>
  );
}
