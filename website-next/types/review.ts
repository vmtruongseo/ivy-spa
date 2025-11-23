export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: {
    vi: string;
    en: string;
  };
  reviewerAvatar: string;
  rating: number;
  staffId?: string;
  serviceId?: string;
  serviceName?: {
    vi: string;
    en: string;
  };
  title: {
    vi: string;
    en: string;
  };
  content: {
    vi: string;
    en: string;
  };
  photos?: string[];
  verified: boolean;
  helpful: number;
  date: string;
  response?: {
    date: string;
    content: {
      vi: string;
      en: string;
    };
  };
}

export interface ReviewSummary {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: Record<string, number>;
  verifiedPercent: number;
  withPhotos: number;
  responseRate: number;
}
