export interface ServiceCategory {
  id: string;
  name: {
    en: string;
    vi: string;
  };
  icon: string;
  image: string;
  description: {
    en: string;
    vi: string;
  };
  slug: string;
  isFeatured?: boolean;
  order?: number;
  services?: Service[]; // List of services in this category
}

export interface Service {
  id: string;
  categoryId: string;
  category?: ServiceCategory | any; // Populated category
  name: {
    en: string;
    vi: string;
  };
  image: string | { url: string };
  duration: number;
  price: number;
  discount?: number;
  description?: {
    en: string;
    vi: string;
  };
  content?: any; // Lexical Rich Text
  slug?: string;
  isFree?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  isFirstTimeOnly?: boolean;
  highlights?: {
    icon: string;
    text?: {
      en: string;
      vi: string;
    };
    title?: {
      en: string;
      vi: string;
    };
    description?: {
      en: string;
      vi: string;
    };
  }[];
  benefits?: {
    icon: string;
    title: {
      en: string;
      vi: string;
    };
    description: {
      en: string;
      vi: string;
    };
  }[];
  process?: {
    title: {
      en: string;
      vi: string;
    };
    description: {
      en: string;
      vi: string;
    };
    image?: string | { url: string };
  }[];
  faqs?: {
    question: {
      en: string;
      vi: string;
    };
    answer: {
      en: string;
      vi: string;
    };
  }[];
  relatedServices?: string[] | Service[];
  aftercareId?: string;
}
