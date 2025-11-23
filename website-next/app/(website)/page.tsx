import HeroSlider from "@/components/home/HeroSlider";
import CoreValues from "@/components/home/CoreValues";
import AboutSection from "@/components/home/AboutSection";
import BestSellerServices from "@/components/home/BestSellerServices";
import ServiceMatrix from "@/components/home/ServiceMatrix";
import CertificatesCarousel from "@/components/home/CertificatesCarousel";
import Testimonials from "@/components/home/Testimonials";
import FAQAccordion from "@/components/home/FAQAccordion";
import SocialProofStats from "@/components/home/SocialProofStats";
import MediaGallery from "@/components/home/MediaGallery";
import BlogPreview from "@/components/home/BlogPreview";
import PrefooterCTA from "@/components/home/PrefooterCTA";
import { getPayloadClient } from "@/lib/payload";
import { Service, ServiceCategory } from "@/types/service";
import { BlogPost } from "@/types/blog";
import { Review } from "@/types/review";
import { DEFAULT_IMAGES } from "@/lib/image-fallback";

// Helper to map Payload doc to Service
const mapPayloadToService = (doc: any): Service => {
  return {
    id: doc.id,
    categoryId: typeof doc.category === 'object' ? doc.category?.id : doc.category || 'general',
    name: {
      vi: doc.name?.vi || doc.title || '',
      en: doc.name?.en || doc.title || ''
    },
    image: doc.image?.url || doc.imageUrl || '',
    duration: doc.duration || 60,
    price: doc.price || 0,
    description: {
      vi: doc.description?.vi || doc.description || '',
      en: doc.description?.en || doc.description || ''
    },
    slug: doc.slug,
    isPopular: doc.isPopular || false
  };
};

// Helper to map Payload doc to ServiceCategory
const mapPayloadToCategory = (doc: any): ServiceCategory => {
  return {
    id: doc.id,
    name: {
      vi: doc.name?.vi || doc.name || '',
      en: doc.name?.en || doc.name || ''
    },
    icon: doc.icon || 'sparkles',
    image: doc.image?.url || '',
    description: {
      vi: doc.description?.vi || doc.description || '',
      en: doc.description?.en || doc.description || ''
    }
  };
};

// Helper to map Payload doc to BlogPost
const mapPayloadToBlogPost = (doc: any): BlogPost => {
  const title = typeof doc.title === 'string' ? { vi: doc.title, en: doc.title } : (doc.title || { vi: '', en: '' });
  const excerpt = typeof doc.excerpt === 'string' ? { vi: doc.excerpt, en: doc.excerpt } : (doc.excerpt || { vi: '', en: '' });
  
  return {
    id: doc.id,
    slug: doc.slug,
    title,
    excerpt,
    featuredImage: doc.imageUrl || (doc.image?.url ? doc.image.url : DEFAULT_IMAGES.blog),
    category: typeof doc.category === 'object' ? doc.category?.name?.vi || doc.category?.id : doc.category,
    author: {
      staffId: typeof doc.author === 'object' ? doc.author?.id : 'admin',
      name: typeof doc.author === 'object' ? (doc.author?.name || doc.author?.email) : 'Admin',
      role: 'Editor'
    },
    publishedDate: doc.publishedDate || new Date().toISOString(),
    readTime: doc.readTime || 5,
    tags: doc.tags?.map((t: any) => typeof t === 'object' ? t.name : t) || [],
    featured: doc.featured || false,
    content: doc.content || { vi: '', en: '' },
    seo: {
      metaTitle: { vi: doc.meta?.title || title.vi, en: '' },
      metaDescription: { vi: doc.meta?.description || excerpt.vi, en: '' },
      keywords: []
    },
    relatedPosts: []
  };
};

// Helper to map Payload doc to Review
const mapPayloadToReview = (doc: any): Review => {
  return {
    id: doc.id,
    reviewerId: doc.reviewerId || 'anonymous',
    reviewerName: {
      vi: doc.reviewerName?.vi || doc.reviewerName || 'Khách hàng',
      en: doc.reviewerName?.en || doc.reviewerName || 'Customer'
    },
    reviewerAvatar: doc.reviewerAvatar?.url || '',
    rating: doc.rating || 5,
    serviceName: {
      vi: doc.serviceName?.vi || doc.serviceName || '',
      en: doc.serviceName?.en || doc.serviceName || ''
    },
    title: {
      vi: doc.title?.vi || doc.title || '',
      en: doc.title?.en || doc.title || ''
    },
    content: {
      vi: doc.content?.vi || doc.content || '',
      en: doc.content?.en || doc.content || ''
    },
    verified: doc.verified || false,
    helpful: doc.helpful || 0,
    date: doc.date || new Date().toISOString()
  };
};

export default async function Home() {
  let services: Service[] = [];
  let categories: ServiceCategory[] = [];
  let posts: BlogPost[] = [];
  let reviews: Review[] = [];

  try {
    const payload = await getPayloadClient();
    
    const [servicesResult, categoriesResult, postsResult, reviewsResult] = await Promise.all([
      // Fetch Best Seller Services
      payload.find({
        collection: 'services',
        limit: 6,
        where: {
          isPopular: {
            equals: true
          }
        }
      }),
      // Fetch Service Categories
      payload.find({
        collection: 'categories',
        limit: 12,
        sort: 'order'
      }),
      // Fetch Latest Blog Posts
      payload.find({
        collection: 'blogs',
        limit: 3,
        sort: '-publishedDate'
      }),
      // Fetch Reviews
      payload.find({
        collection: 'reviews',
        limit: 5,
        sort: '-date',
        where: {
          rating: {
            greater_than_equal: 4
          }
        }
      })
    ]);
    
    if (servicesResult.docs.length > 0) {
      services = servicesResult.docs.map(mapPayloadToService);
    }

    if (categoriesResult.docs.length > 0) {
      categories = categoriesResult.docs.map(mapPayloadToCategory);
    }

    if (postsResult.docs.length > 0) {
      posts = postsResult.docs.map(mapPayloadToBlogPost);
    }

    if (reviewsResult.docs.length > 0) {
      reviews = reviewsResult.docs.map(mapPayloadToReview);
    }

  } catch (e) {
    console.error("Failed to fetch home page data", e);
    // Fallback to empty arrays, components will use their default data
  }

  return (
    <main className="min-h-screen">
      <HeroSlider />
      <CoreValues />
      <AboutSection />
      <BestSellerServices services={services} />
      <ServiceMatrix categories={categories} />
      <CertificatesCarousel />
      <FAQAccordion />
      <SocialProofStats />
      <Testimonials reviews={reviews} />
      <MediaGallery />
      <BlogPreview posts={posts} />
      <PrefooterCTA />
    </main>
  );
}
