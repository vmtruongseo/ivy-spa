export interface ProductImage {
  url: string;
  alt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: {
    vi: string;
    en: string;
  };
  category: string;
  brand: string;
  price: number;
  originalPrice?: number;
  currency: string;
  image: string;
  images: string[];
  description: {
    vi: string;
    en: string;
  };
  content?: any; // Lexical Rich Text
  shortDescription: {
    vi: string;
    en: string;
  };
  ingredients?: {
    vi: string;
    en: string;
  };
  howToUse?: {
    vi: string;
    en: string;
  };
  volume?: string;
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  featured: boolean;
  bestseller: boolean;
  new: boolean;
  benefits?: {
    vi: string[];
    en: string[];
  };
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: {
    vi: string;
    en: string;
  };
  icon: string;
  color: string;
  description: {
    vi: string;
    en: string;
  };
}
