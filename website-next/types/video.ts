export interface Video {
  id: string;
  title: {
    vi: string;
    en: string;
  };
  thumbnail: string;
  duration: string;
  category: string;
  views: string;
  publishedDate: string;
  videoUrl?: string; // For modal
}

export interface VideoCategory {
  id: string;
  name: {
    vi: string;
    en: string;
  };
}
