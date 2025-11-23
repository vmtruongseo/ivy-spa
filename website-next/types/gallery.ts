export interface BeforeAfterItem {
  id: string | number;
  category: string;
  before: string;
  after: string;
  title: string;
  description: string;
}

export interface VideoItem {
  id: string | number;
  thumbnail: string;
  title: string;
  duration: string;
  views: string;
  likes: string;
  url?: string;
  category?: string;
}

export interface FacilityItem {
  id: string | number;
  image: string;
  title: string;
}
