import HeroSlider from "@/components/home/HeroSlider";
import CoreValues from "@/components/home/CoreValues";
import AboutSection from "@/components/home/AboutSection";
import BestSellerServices from "@/components/home/BestSellerServices";
import FeaturedPackages from "@/components/home/FeaturedPackages";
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
import { Calendar, Compass } from "lucide-react";

// Helper to map Payload doc to Service
const mapPayloadToService = (doc: any): Service => {
  const nameVi = typeof doc.name === 'string' ? doc.name : (doc.name?.vi || (typeof doc.title === 'string' ? doc.title : doc.title?.vi) || '');
  const nameEn = typeof doc.name === 'string' ? doc.name : (doc.name?.en || (typeof doc.title === 'string' ? doc.title : doc.title?.en) || '');
  const getStr = (val: any) => typeof val === 'string' ? val : '';

  return {
    id: doc.id,
    categoryId: typeof doc.category === 'object' ? doc.category?.id : doc.category || 'general',
    name: {
      vi: nameVi,
      en: nameEn
    },
    image: doc.image?.url || doc.imageUrl || '',
    duration: doc.duration || 60,
    price: doc.price || 0,
    description: {
      vi: doc.description?.vi || getStr(doc.description) || '',
      en: doc.description?.en || getStr(doc.description) || ''
    },
    slug: doc.slug || doc.id,
    isPopular: doc.isPopular || false
  };
};

// Helper to map Payload doc to ServiceCategory
const mapPayloadToCategory = (doc: any): ServiceCategory => {
  const getStr = (val: any) => typeof val === 'string' ? val : '';
  return {
    id: doc.id,
    name: {
      vi: doc.name?.vi || getStr(doc.name) || '',
      en: doc.name?.en || getStr(doc.name) || ''
    },
    icon: doc.icon || 'sparkles',
    image: doc.image?.url || doc.imageUrl || '',
    description: {
      vi: doc.description?.vi || getStr(doc.description) || '',
      en: doc.description?.en || getStr(doc.description) || ''
    },
    slug: doc.slug || doc.id,
    isFeatured: doc.isFeatured || false,
    order: doc.order || 0,
    services: []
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

// Helper to map Payload slides
const mapPayloadToSlides = (slides: any[]): any[] | undefined => {
  if (!slides || !Array.isArray(slides)) return undefined;
  return slides.map((slide, index) => ({
    id: index + 1,
    type: slide.type,
    src: slide.type === 'image' ? (slide.image?.url || '') : (slide.videoUrl || ''),
    alt: (typeof slide.title === 'string' ? slide.title : slide.title?.vi) || 'Slide',
    title: (
      <>
        {typeof slide.title === 'string' ? slide.title : slide.title?.vi}
        {(typeof slide.highlightText === 'string' ? slide.highlightText : slide.highlightText?.vi) && (
          <span className="text-[var(--ivy-hero-highlight)] block mt-2">
            {typeof slide.highlightText === 'string' ? slide.highlightText : slide.highlightText?.vi}
          </span>
        )}
      </>
    ),
    description: (typeof slide.description === 'string' ? slide.description : slide.description?.vi) || '',
    primaryAction: {
      label: (typeof slide.primaryAction?.label === 'string' ? slide.primaryAction.label : slide.primaryAction?.label?.vi) || 'Đặt Lịch Ngay',
      type: slide.primaryAction?.type || 'button',
      action: slide.primaryAction?.type === 'booking' ? 'booking' : undefined,
      href: slide.primaryAction?.url,
      icon: <Calendar className="w-5 h-5" />
    },
    secondaryAction: {
      label: (typeof slide.secondaryAction?.label === 'string' ? slide.secondaryAction.label : slide.secondaryAction?.label?.vi) || 'Xem Chi Tiết',
      type: slide.secondaryAction?.type || 'button',
      action: slide.secondaryAction?.type === 'booking' ? 'booking' : undefined,
      href: slide.secondaryAction?.url,
      icon: <Compass className="w-5 h-5" />
    }
  }));
};

// Helper to map Payload features
const mapPayloadToFeatures = (features: any[]): any[] | undefined => {
  if (!features || !Array.isArray(features)) return undefined;
  return features.map(f => ({
    icon: f.icon,
    title: (typeof f.title === 'string' ? f.title : f.title?.vi) || '',
    description: (typeof f.description === 'string' ? f.description : f.description?.vi) || '',
    list: f.features?.map((item: any) => (typeof item.text === 'string' ? item.text : item.text?.vi) || '') || [],
    isPrimary: f.isPrimary,
    badge: (typeof f.badge === 'string' ? f.badge : f.badge?.vi)
  }));
};

// Helper to map Payload About Section
const mapPayloadToAbout = (about: any): any | undefined => {
  if (!about) return undefined;
  return {
    badge: (typeof about.badge === 'string' ? about.badge : about.badge?.vi),
    title: (typeof about.title === 'string' ? about.title : about.title?.vi),
    subtitle: (typeof about.subtitle === 'string' ? about.subtitle : about.subtitle?.vi),
    description1: (typeof about.description1 === 'string' ? about.description1 : about.description1?.vi),
    description2: (typeof about.description2 === 'string' ? about.description2 : about.description2?.vi),
    stats: about.stats?.map((s: any) => ({
      value: s.value,
      label: (typeof s.label === 'string' ? s.label : s.label?.vi)
    }))
  };
};

// Helper to map Payload FAQs
const mapPayloadToFAQ = (faqs: any[]): any[] | undefined => {
  if (!faqs || !Array.isArray(faqs)) return undefined;
  return faqs.map(f => {
    // Handle relationship expansion
    const faq = typeof f === 'string' ? null : f; // If it's just ID, we can't use it easily without population
    if (!faq) return null;
    
    return {
      id: faq.id,
      question: (typeof faq.question === 'string' ? faq.question : faq.question?.vi) || '',
      answer: (typeof faq.answer === 'string' ? faq.answer : faq.answer?.vi) || faq.answer, // RichText might be object
      category: faq.category
    };
  }).filter(Boolean);
};

// Helper to map Payload Stats
const mapPayloadToStats = (stats: any[]): any[] | undefined => {
  if (!stats || !Array.isArray(stats)) return undefined;
  return stats.map(s => ({
    value: s.value,
    label: (typeof s.label === 'string' ? s.label : s.label?.vi) || '',
    sublabel: (typeof s.sublabel === 'string' ? s.sublabel : s.sublabel?.vi) || '',
    icon: s.icon
  }));
};

export default async function Home() {
  let services: Service[] = [];
  let categories: ServiceCategory[] = [];
  let posts: BlogPost[] = [];
  let reviews: Review[] = [];
  let homeData: any = null;

  try {
    const payload = await getPayloadClient();
    
    const [servicesResult, categoriesResult, postsResult, reviewsResult, allServicesResult, homePageResult] = await Promise.all([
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
        limit: 100,
        sort: 'order',
        where: {
          or: [
            {
              type: {
                equals: 'service'
              }
            },
            {
              type: {
                equals: 'both'
              }
            }
          ]
        }
      }),
      // Fetch Latest Blog Posts
      payload.find({
        collection: 'posts',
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
      }),
      // Fetch All Services for Category Mapping
      payload.find({
        collection: 'services',
        limit: 200,
        pagination: false,
      }),
      // Fetch Home Page Content
      payload.findGlobal({
        slug: 'home-page' as any,
        depth: 2,
      }),
    ]);
    
    if (servicesResult.docs.length > 0) {
      services = servicesResult.docs.map(mapPayloadToService);
    }

    if (categoriesResult.docs.length > 0) {
      categories = categoriesResult.docs.map(mapPayloadToCategory);
    }

    // Map services to categories
    if (allServicesResult.docs.length > 0) {
      const allServices = allServicesResult.docs.map(mapPayloadToService);
      categories = categories.map(cat => ({
        ...cat,
        services: allServices.filter(s => s.categoryId === cat.id)
      }));
    }

    if (postsResult.docs.length > 0) {
      posts = postsResult.docs.map(mapPayloadToBlogPost);
    }

    if (reviewsResult.docs.length > 0) {
      reviews = reviewsResult.docs.map(mapPayloadToReview);
    }

    homeData = homePageResult;

  } catch (e) {
    console.error("Failed to fetch home page data", e);
    // Fallback to empty arrays, components will use their default data
  }

  return (
    <main className="min-h-screen">
      <HeroSlider initialSlides={mapPayloadToSlides(homeData?.heroSlides)} />
      <CoreValues data={homeData?.coreValues ? { features: mapPayloadToFeatures(homeData.coreValues) } : undefined} />
      <AboutSection data={mapPayloadToAbout(homeData?.aboutSection)} />
      <BestSellerServices services={services} categories={categories} />
      <FeaturedPackages />
      <ServiceMatrix categories={categories} />
      <CertificatesCarousel />
      <FAQAccordion items={mapPayloadToFAQ(homeData?.faqs)} />
      <SocialProofStats stats={mapPayloadToStats(homeData?.socialProof)} />
      <Testimonials reviews={reviews} />
      <MediaGallery />
      <BlogPreview posts={posts} />
      <PrefooterCTA />
    </main>
  );
}
