import { Service, Product } from '@/payload-types';

export interface Package {
  id: string;
  name: {
    vi?: string;
    en?: string;
  };
  description?: {
    vi?: string;
    en?: string;
  };
  price: number;
  originalPrice?: number;
  validityDays: number;
  isOutcomeBased: boolean;
  items: {
    item: {
      relationTo: 'services' | 'products';
      value: string | Service | Product;
    };
    quantity: number;
    id?: string;
  }[];
  isActive: boolean;
  updatedAt: string;
  createdAt: string;
}
