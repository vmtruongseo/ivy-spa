export interface Staff {
  id: string;
  name: {
    vi: string;
    en: string;
  };
  title?: {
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
  experience?: {
    vi: string;
    en: string;
  };
  education?: {
    vi: string;
    en: string;
  };
  languages?: {
    language: string;
  }[];
  certifications?: {
    certification: string;
  }[];
  achievements?: {
    achievement: string;
  }[];
  image?: any; // Payload Media type
  imageUrl?: string;
  specialties?: {
    specialty: string;
  }[];
}
