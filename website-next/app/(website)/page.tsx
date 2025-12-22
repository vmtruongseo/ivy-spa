import HeroSlider, { DEFAULT_SLIDES, type SlideData } from "@/components/home/HeroSlider";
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
import { RenderBlocks } from "@/modules/content/components/RenderBlocks";
import { SocialFeedGallery } from "@/modules/marketing/components/SocialFeedGallery";
import { getPayloadClient } from "@/lib/payload";
import { Service, ServiceCategory } from "@/types/service";
import { BlogPost } from "@/types/blog";
import { Review } from "@/types/review";
import { DEFAULT_IMAGES } from "@/lib/image-fallback";
import { Calendar, Compass } from "lucide-react";

export default async function Home() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Home Page from 'Pages' collection (New Block-based approach)
  let homePage: any = null;
  let homeGlobal: any = null;

  try {
    const [pagesResult, globalResult] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: { slug: { equals: 'home' } },
        depth: 2,
      }),
      payload.findGlobal({
        slug: 'home-page' as any,
        depth: 2,
        locale: 'all',
      }),
    ]);

    if (pagesResult.docs.length > 0) {
      homePage = pagesResult.docs[0];
    }
    homeGlobal = globalResult;
  } catch (error) {
    console.error("Error fetching home page data:", error);
  }

  // If we have a layout from CMS, use it - but merge heroSlides from global if heroSlider block has no media
  if (homePage && homePage.layout && homePage.layout.length > 0) {
    // Check if heroSlider block exists and needs media from global
    const mergedLayout = homePage.layout.map((block: any) => {
      if (block.blockType === 'heroSlider' && homeGlobal?.heroSlides) {
        // Always merge slides from global, mapping to block format
        // This ensures the Global > Home Slider settings are the primary source of truth
        const globalSlides = homeGlobal.heroSlides.vi || homeGlobal.heroSlides.en || homeGlobal.heroSlides;
        if (Array.isArray(globalSlides) && globalSlides.length > 0) {
          return {
            ...block,
            slides: globalSlides.map((gs: any) => {
              // Helper to preserve localized object or return value
              const getLocalizedValue = (val: any) => {
                if (!val) return null;
                if (typeof val === 'string') return val;
                // If it looks like a localized object (has en/vi), keep it as is
                if (val.en !== undefined || val.vi !== undefined) return val;
                return val;
              };

              return {
                type: gs.type || 'image',
                image: gs.image,
                imageUrl: getLocalizedValue(gs.imageUrl),
                videoUrl: getLocalizedValue(gs.videoUrl),
                externalVideoUrl: getLocalizedValue(gs.externalVideoUrl),
                title: getLocalizedValue(gs.title),
                highlightText: getLocalizedValue(gs.highlightText),
                description: getLocalizedValue(gs.description),
                primaryAction: gs.primaryAction,
                secondaryAction: gs.secondaryAction,
                badges: gs.badges,
                id: gs.id,
              };
            }),
          };
        }
      }
      return block;
    });

    return (
      <main className="min-h-screen">
        <RenderBlocks layout={mergedLayout} />
      </main>
    );
  }

  // 2. Fallback to Hardcoded Layout (Old approach)
  // Fetch data for hardcoded components
  let services: Service[] = [];
  let categories: ServiceCategory[] = [];
  let posts: BlogPost[] = [];
  let reviews: Review[] = [];
  let socialFeeds: any[] = [];
  let homeGlobalData: any = null;
  let galleries: any[] = [];
  let videos: any[] = [];

  try {
    const [
      servicesResult,
      categoriesResult,
      postsResult,
      reviewsResult,
      allServicesResult,
      homeGlobalResult,
      socialFeedsResult,
      galleriesResult,
      videosResult
    ] = await Promise.all([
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
      // Fetch Home Page Global (Old Global Config)
      payload.findGlobal({
        slug: 'home-page' as any,
        depth: 2,
        locale: 'all',
      }),
      // Fetch Social Feeds
      payload.find({
        collection: 'social-feeds' as any,
        limit: 12,
        sort: '-postedAt'
      }),
      // Fetch Galleries (Before/After)
      payload.find({
        collection: 'galleries',
        limit: 6,
        depth: 2
      }),
      // Fetch Videos
      payload.find({
        collection: 'videos',
        limit: 6,
        depth: 2
      })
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

    if (socialFeedsResult.docs.length > 0) {
      socialFeeds = socialFeedsResult.docs;
    }

    if (galleriesResult.docs.length > 0) {
      galleries = galleriesResult.docs;
    }

    if (videosResult.docs.length > 0) {
      videos = videosResult.docs;
    }

    homeGlobalData = homeGlobalResult;

  } catch (e) {
    console.error("Failed to fetch fallback home page data", e);
  }

  // Handle localized heroSlides (if locale='all' returns object with en/vi)
  const heroSlidesData = homeGlobalData?.heroSlides?.vi || homeGlobalData?.heroSlides?.en || homeGlobalData?.heroSlides;

  // Map slides with fallback logic
  const mappedSlides = mapPayloadToSlides(heroSlidesData);

  // If mappedSlides is undefined or empty, use DEFAULT_SLIDES
  const finalHeroSlides = (mappedSlides && mappedSlides.length > 0) ? mappedSlides : DEFAULT_SLIDES;

  return (
    <main className="min-h-screen">
      <HeroSlider initialSlides={finalHeroSlides} />
      <CoreValues data={homeGlobalData?.coreValues ? { features: mapPayloadToFeatures(homeGlobalData.coreValues) } : undefined} />
      <AboutSection data={mapPayloadToAbout(homeGlobalData?.aboutSection)} />
      <BestSellerServices services={services} categories={categories} />
      <FeaturedPackages />
      <ServiceMatrix categories={categories} />
      <CertificatesCarousel />
      <FAQAccordion items={mapPayloadToFAQ(homeGlobalData?.faqs)} />
      <SocialProofStats stats={mapPayloadToStats(homeGlobalData?.socialProof)} />
      <Testimonials reviews={reviews} />
      <Testimonials reviews={reviews} />
      <MediaGallery
        beforeAfterItems={mapPayloadToBeforeAfter(galleries)}
        videos={mapPayloadToVideos(videos)}
        facilities={mapPayloadToFacilities(homeGlobalData?.facilityGallery)}
      />
      <div className="container mx-auto px-4 py-16 bg-gray-50/50">
        <SocialFeedGallery posts={socialFeeds} />
      </div>
      <BlogPreview posts={posts} />
      <PrefooterCTA />
    </main>
  );
}

// --- Helper Functions ---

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

const mapPayloadToSlides = (slides: any[]): SlideData[] | undefined => {
  if (!slides || !Array.isArray(slides)) return undefined;

  return slides.map((slide, index) => {
    const getSrc = (locale: 'en' | 'vi') => {
      // Helper to try all locales for a value
      const getAnyLocale = (val: any) => {
        if (!val) return null;
        if (typeof val === 'string') return val;
        return val[locale] || val['vi'] || val['en'] || Object.values(val)[0] || null;
      };

      const imgUrl = getAnyLocale(slide.imageUrl);
      const imgUpload = slide.image?.[locale]?.url || slide.image?.vi?.url || slide.image?.en?.url || slide.image?.url || null;

      const vidUrl = getAnyLocale(slide.videoUrl) || getAnyLocale(slide.externalVideoUrl);

      // Debug: Log video slides
      if (slide.type === 'video') {
        console.log('[Slider Debug] Video slide:', {
          type: slide.type,
          videoUrl: slide.videoUrl,
          extractedVidUrl: vidUrl
        });
      }

      if (slide.type === 'image') {
        // Prioritize uploaded image, then external URL
        return imgUpload || imgUrl || '';
      } else {
        return vidUrl || '';
      }
    };

    const src = {
      en: getSrc('en'),
      vi: getSrc('vi')
    };

    return {
      id: index + 1,
      type: slide.type || 'image',
      src: src,
      alt: slide.title || '',
      title: slide.title || '',
      highlightText: slide.highlightText || '',
      description: slide.description || '',
      primaryAction: {
        label: slide.primaryAction?.label || '',
        type: slide.primaryAction?.type || 'button',
        action: slide.primaryAction?.type === 'booking' ? 'booking' : undefined,
        href: slide.primaryAction?.url || '#',
        icon: <Calendar className="w-5 h-5" />
      },
      secondaryAction: {
        label: slide.secondaryAction?.label || '',
        type: slide.secondaryAction?.type || 'link',
        action: slide.secondaryAction?.type === 'booking' ? 'booking' : undefined,
        href: slide.secondaryAction?.url || '#',
        icon: <Compass className="w-5 h-5" />
      }
    };
  });
};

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

const mapPayloadToFAQ = (faqs: any[]): any[] | undefined => {
  if (!faqs || !Array.isArray(faqs)) return undefined;
  return faqs.map(f => {
    const faq = typeof f === 'string' ? null : f;
    if (!faq) return null;

    return {
      id: faq.id,
      question: (typeof faq.question === 'string' ? faq.question : faq.question?.vi) || '',
      answer: (typeof faq.answer === 'string' ? faq.answer : faq.answer?.vi) || faq.answer,
      category: faq.category
    };
  }).filter(Boolean);
};

const mapPayloadToStats = (stats: any[]): any[] | undefined => {
  if (!stats || !Array.isArray(stats)) return undefined;
  return stats.map(s => ({
    value: s.value,
    label: (typeof s.label === 'string' ? s.label : s.label?.vi) || '',
    sublabel: (typeof s.sublabel === 'string' ? s.sublabel : s.sublabel?.vi) || '',
    icon: s.icon
  }));
};

const mapPayloadToBeforeAfter = (docs: any[]): any[] | undefined => {
  if (!docs || !Array.isArray(docs)) return undefined;
  return docs.map((doc, index) => ({
    id: doc.id || index,
    category: typeof doc.service === 'object' ? (doc.service?.category?.slug || 'facial') : 'facial', // Simple fallback mapping
    before: doc.beforeImage?.url || '',
    after: doc.afterImage?.url || '',
    title: (typeof doc.title === 'string' ? doc.title : doc.title?.vi) || '',
    description: (typeof doc.description === 'string' ? doc.description : doc.description?.vi) || ''
  }));
};

const mapPayloadToVideos = (docs: any[]): any[] | undefined => {
  if (!docs || !Array.isArray(docs)) return undefined;
  return docs.map((doc, index) => ({
    id: doc.id || index,
    thumbnail: doc.thumbnail?.url || '',
    title: (typeof doc.title === 'string' ? doc.title : doc.title?.vi) || '',
    duration: doc.duration || '',
    views: '1K', // Mock or add field
    likes: '100' // Mock or add field
  }));
};

const mapPayloadToFacilities = (items: any[]): any[] | undefined => {
  if (!items || !Array.isArray(items)) return undefined;
  return items.map((item, index) => ({
    id: item.id || index,
    image: item.image?.url || '',
    title: (typeof item.title === 'string' ? item.title : item.title?.vi) || ''
  }));
};
