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
}

export interface Service {
  id: string;
  categoryId: string;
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
  aftercareId?: string;
}
