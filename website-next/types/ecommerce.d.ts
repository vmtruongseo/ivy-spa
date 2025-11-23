/**
 * E-commerce Type Definitions
 * 
 * Comprehensive TypeScript types for IVY Beauty & Spa e-commerce system
 * Includes: Cart, Payment, Orders, Products
 * 
 * @module types/ecommerce
 */

import { LocalizedString } from './global';

// ========================================
// CART TYPES
// ========================================

/**
 * Cart item representing a product added to shopping cart
 */
export interface CartItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  quantity: number;
  volume?: string;
  category?: string;
}

/**
 * Complete cart state with items and calculated totals
 */
export interface CartState {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  itemCount: number;
}

/**
 * Cart storage interface for localStorage persistence
 */
export interface CartStorage {
  items: CartItem[];
  lastUpdated: string;
}

// ========================================
// PRODUCT TYPES
// ========================================

/**
 * Complete product definition with multilingual support
 */
export interface Product {
  id: string;
  slug: string;
  name: LocalizedString;
  category: string;
  categoryId: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  discount: number | null;
  currency: string;
  image: string;
  images: string[];
  description: LocalizedString;
  shortDescription: LocalizedString;
  ingredients: LocalizedString;
  howToUse: LocalizedString;
  volume: string;
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  featured: boolean;
  bestseller: boolean;
  new: boolean;
  benefits: LocalizedString[];
  suitableFor: LocalizedString;
  sku: string;
}

/**
 * Product category with multilingual name
 */
export interface ProductCategory {
  id: string;
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  image: string;
  productCount: number;
}

// ========================================
// ORDER TYPES
// ========================================

/**
 * Customer information for orders
 */
export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

/**
 * Shipping address details
 */
export interface ShippingAddress {
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  sameAsBilling: boolean;
}

/**
 * Payment method selection
 */
export interface PaymentMethod {
  method: 'card' | 'etransfer' | 'store';
  details?: string;
}

/**
 * Order totals breakdown
 */
export interface OrderTotals {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: string;
}

/**
 * Complete order with all details
 */
export interface Order {
  orderNumber: string;
  orderDate: string;
  customer: CustomerInfo;
  shipping: ShippingAddress;
  payment: PaymentMethod;
  items: CartItem[];
  totals: OrderTotals;
  status: OrderStatus;
}

/**
 * Order status enum
 */
export type OrderStatus = 
  | 'pending' 
  | 'processing' 
  | 'confirmed' 
  | 'shipped' 
  | 'delivered' 
  | 'cancelled';

/**
 * Order storage for sessionStorage
 */
export interface OrderStorage {
  order: Order;
  completedAt: string;
}

// ========================================
// WINDOW EXTENSIONS
// ========================================

declare global {
  interface Window {
    /**
     * Global cart management functions
     */
    addToCart?: any; // Flexible signature for both Product and productId string
    addToCartFromProduct?: (productId: string) => void;
    updateQuantity?: (productId: string, quantity: number) => void;
    removeFromCart?: (productId: string) => void;
    clearCart?: () => void;
    
    /**
     * Cart state
     */
    cartItems?: CartItem[];
    
    /**
     * Product detail functions
     */
    changeMainImage?: (imageUrl: string, index: number) => void;
    toggleWishlist?: (productId: string) => void;
    
    /**
     * Payment functions
     */
    proceedToCheckout?: () => void;
    handlePlaceOrder?: () => Promise<void>;
  }
}

// ========================================
// UTILITY TYPES
// ========================================

/**
 * Cart notification options
 */
export interface CartNotification {
  type: 'success' | 'error' | 'info';
  message: string;
  duration?: number;
}

/**
 * Product filter options
 */
export interface ProductFilter {
  category?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  featured?: boolean;
  bestseller?: boolean;
  new?: boolean;
  search?: string;
}

/**
 * Product sort options
 */
export type ProductSortOption = 
  | 'name-asc' 
  | 'name-desc' 
  | 'price-asc' 
  | 'price-desc' 
  | 'rating-desc' 
  | 'newest';

/**
 * Pagination options
 */
export interface PaginationOptions {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
