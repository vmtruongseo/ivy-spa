export interface Location {
  id: string;
  type?: 'physical' | 'virtual';
  name: {
    vi: string;
    en: string;
  };
  address: {
    street?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    country?: string;
    full: {
      vi: string;
      en: string;
    };
  };
  phone: string;
  email: string;
  hours?: {
    vi?: string;
    en?: string;
    [key: string]: any;
  };
  coordinates?: {
    lat: number;
    lng: number;
  };
  image?: string | { url: string };
  mainImageCaption?: {
    vi?: string;
    en?: string;
  };
  badge?: {
    vi?: string;
    en?: string;
  };
  amenities?: {
    icon: 'car' | 'wifi' | 'coffee' | 'accessibility' | 'utensils' | 'info';
    label: {
      vi: string;
      en: string;
    };
  }[];
  gallery?: {
    image: string | { url: string };
    caption?: {
      vi?: string;
      en?: string;
    };
  }[];
  mapUrl?: string;
  embedUrl?: string;
}
