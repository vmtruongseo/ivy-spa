export interface Package {
  id: string;
  name: any; // Localized string
  description?: any; // Localized string
  image?: any; // Media
  gallery?: {
    image: any; // Media
    id?: string;
  }[];
  price: number;
  originalPrice?: number;
  validityDays?: number;
  items?: {
    item: any; // Polymorphic relationship (Service | Product)
    quantity: number;
    id?: string;
  }[];
  slug?: string;
  isOutcomeBased?: boolean;
  updatedAt: string;
  createdAt: string;
}
