export interface BeautyJourney {
  id: string;
  customer: {
    name: string;
    avatar: string;
  };
  title: string;
  summary: string;
  beforeImage: string;
  afterImage: string;
  duration: string;
  totalTreatments: number;
  keyResults: string[];
  services: string[]; // Service names
  expert?: {
    name: string;
    title: string;
  };
  featured: boolean;
}
