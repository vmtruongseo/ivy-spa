export interface Location {
  id: string;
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
  mapUrl?: string;
  embedUrl?: string;
}
