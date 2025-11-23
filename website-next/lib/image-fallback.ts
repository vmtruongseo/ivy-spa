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

export function getServiceImage(service: Service, category?: ServiceCategory | null): string {
  if (service.image) return typeof service.image === 'string' ? service.image : service.image.url;
  if (category?.image) return category.image;
  return DEFAULT_IMAGES.service;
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
