export interface Staff {
  id: string;
  name: {
    vi: string;
    en: string;
  };
  role: {
    vi: string;
    en: string;
  };
  bio?: {
    vi: string;
    en: string;
  };
  image?: any; // Payload Media type
  imageUrl?: string;
  specialties?: {
    specialty: string;
  }[];
}
