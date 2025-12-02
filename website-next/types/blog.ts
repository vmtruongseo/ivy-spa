export interface BlogPost {
  id: string;
  slug: string;
  title: {
    vi: string;
    en: string;
  };
  excerpt: {
    vi: string;
    en: string;
  };
  featuredImage: string;
  category: string;
  author: {
    staffId: string;
    name: string;
    role: string;
  };
  publishedDate: string;
  readTime: number;
  tags: string[];
  featured: boolean;
  content: {
    vi: string;
    en: string;
  };
  seo: {
    metaTitle: {
      vi: string;
      en: string;
    };
    metaDescription: {
      vi: string;
      en: string;
    };
    keywords: string[];
  };
  relatedPosts: string[];
}

export interface BlogCategory {
  id: string;
  slug?: string;
  name: {
    vi: string;
    en: string;
  };
  icon: string;
  color: string;
}
