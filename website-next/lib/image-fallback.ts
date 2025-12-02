import { Service, ServiceCategory } from '@/types/service';
import { Product } from '@/types/product';
import { BlogPost, BlogCategory } from '@/types/blog';

export const DEFAULT_IMAGES = {
  service: '/images/placeholder-service.svg',
  category: '/images/placeholder-category.svg',
  product: '/images/placeholder-product.svg',
  blog: '/images/placeholder-blog.svg',
  avatar: '/images/placeholder-avatar.svg',
  hero: '/images/placeholder-hero.svg',
  treatment: '/images/placeholder-treatment.svg',
  journey: '/images/placeholder-journey.svg',
  promotion: '/images/placeholder-promotion.svg',
  news: '/images/placeholder-news.svg',
  gallery: '/images/placeholder-gallery.svg',
};

// ========================================
// CATEGORY-SPECIFIC PLACEHOLDERS
// ========================================

const CATEGORY_PLACEHOLDERS: Record<string, string> = {
    'spa': 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop&q=80',
    'medical_services': 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&fit=crop&q=80',
    'healing': 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&h=600&fit=crop&q=80',
    'face_retouching_natural': 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&fit=crop&q=80',
    'self_improvement': 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop&q=80',
    'accessibility_new': 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80',
    'hot_tub': 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop&q=80',
    'brush': 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=600&fit=crop&q=80',
    'visibility': 'https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=800&h=600&fit=crop&q=80',
    'card_giftcard': 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80',
    'soap': 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=600&fit=crop&q=80',
    'flash_on': 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=600&fit=crop&q=80'
};

// ========================================
// CATEGORY ID → ICON MAPPING
// ========================================

const CATEGORY_ICON_MAP: Record<string, string> = {
    'facial': 'spa',
    'medical-treatment': 'medical_services',
    'advanced-treatment': 'healing',
    'anti-aging': 'face_retouching_natural',
    'head-spa': 'self_improvement',
    'body-treatment': 'accessibility_new',
    'massage': 'hot_tub',
    'pmu': 'brush',
    'lashes': 'visibility',
    'packages': 'card_giftcard',
    'waxing': 'soap',
    'laser-hair-removal': 'flash_on',
    'body': 'accessibility_new',
    'laser': 'flash_on'
};

/**
 * Get category icon by ID
 */
function getCategoryIconById(categoryId: string): string {
    return CATEGORY_ICON_MAP[categoryId] || 'spa';
}

export function getServiceImage(service: Service, category?: ServiceCategory | null): string {
  // 1. Service has direct image
  if (service.image) return typeof service.image === 'string' ? service.image : service.image.url;
  
  // 2. Category has image
  if (category?.image) return category.image;

  // 3. Use category icon-based placeholder (Priority)
  if (category?.icon) {
      const placeholder = CATEGORY_PLACEHOLDERS[category.icon];
      if (placeholder) return placeholder;
  }

  // 4. Fallback to service category ID placeholder
  if (service.categoryId) {
      const categoryIcon = getCategoryIconById(service.categoryId);
      if (categoryIcon && CATEGORY_PLACEHOLDERS[categoryIcon]) {
          return CATEGORY_PLACEHOLDERS[categoryIcon];
      }
  }

  // 5. Default placeholder
  return DEFAULT_IMAGES.service;
}

export function getCategoryImage(category: ServiceCategory): string {
    // 1. Category has direct image
    if (category.image) return category.image;

    // 2. Use icon-based placeholder
    if (category.icon) {
        const placeholder = CATEGORY_PLACEHOLDERS[category.icon];
        if (placeholder) return placeholder;
    }

    // 3. Default placeholder
    return DEFAULT_IMAGES.category;
}

export function getProductImage(product: Product, category?: any | null): string {
  if (product.image) return product.image;
  // Check if category is an object with image/imageUrl
  if (category && typeof category === 'object') {
      if ('image' in category && category.image) return category.image;
      if ('imageUrl' in category && category.imageUrl) return category.imageUrl;
  }
  return DEFAULT_IMAGES.product;
}

export function getBlogImage(post: BlogPost, category?: BlogCategory | null): string {
  if (post.featuredImage) return post.featuredImage;
  return DEFAULT_IMAGES.blog;
}
