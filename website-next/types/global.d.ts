/**
 * Global Type Definitions for IVY Spa Website
 * Shared across all modules
 * 
 * @version 2.0.0
 * @description Core TypeScript types for entire application
 */

// ========================================
// WINDOW GLOBAL EXTENSIONS
// ========================================

declare global {
  interface Window {
    // i18n system
    i18n?: any; // Use 'any' to avoid circular dependency with I18n class
    I18n?: any; // I18n class constructor
    
    // Legacy i18n properties (backward compatibility)
    translations?: Record<string, any>;
    currentLanguage?: 'vi' | 'en';
    switchLanguage?: (lang: 'vi' | 'en') => void;
    t?: (key: string, fallback?: string) => string;
    
    // Booking modal functions
    openBookingModal?: (locationId?: string) => void;
    openBookingModalWithService?: (serviceIds: string | string[], locationId?: string) => void;
    openBookingModalWithCategory?: (categoryId: string, locationId?: string) => void;
    openBookingModalWithLocation?: (locationId: string | null) => void;
    initBookingModal?: () => void;
    
    // Privacy Modal
    openPrivacyPreferencesModal?: () => void;

    // Booking modal helper functions
    selectLocation?: (locationId: string) => void;
    filterByCategory?: (categoryId: string) => void;
    clearCategoryFilter?: (categoryId?: string) => void;
    toggleService?: (serviceId: string) => void;
    handleServiceSearch?: (value: string) => void;
    clearServiceSearch?: () => void;
    toggleFilterExpanded?: () => void;
    clearAllServices?: () => void;
    handleNextStep?: () => void;
    handlePrevStep?: () => void;
    updateFirstTimeStatus?: () => void;
    showMessage?: (message: string) => void;
    quickSelectDate?: (dateValue: string) => void;
    updateDateSelection?: () => void;
    showDatePicker?: () => void;
    showTimePicker?: () => void;
    quickSelectTime?: (period: string) => void;
    updateTimeSelection?: (selectedPeriod?: string | null) => void;
    toggleCategoryFilter?: (categoryId?: string) => void;
    useMyLocation?: () => void;
    
    // Quick View modal functions
    openQuickView?: (serviceId: string) => void;
    closeQuickView?: () => void;
    bookFromQuickView?: () => void;
    initQuickView?: () => void;
    
    // Team Member modal functions
    openTeamMemberModal?: (memberId: string) => Promise<void>;
    closeTeamMemberModal?: () => void;
    getTeamMemberById?: (memberId: string) => any;
    
    // Carousel functions
    navigateCarousel?: (direction: number) => void;
    goToSlide?: (index: number) => void;
    openBookingWithService?: (serviceId: string) => void;
    handleCarouselImageError?: (img: HTMLImageElement, icon?: string) => void;
    
    // FAQ Accordion functions
    initFaqAccordion?: () => void;
    handleFAQSearch?: (event: Event) => void;
    searchFAQ?: (query: string) => void;
    
    // Search functions
    openGlobalSearch?: () => void;
    closeGlobalSearch?: () => void;
    reinitGlobalSearch?: () => boolean;
    openSearchPanel?: () => void;
    closeSearchPanel?: () => void;
    
    // Dark mode
    toggleTheme?: () => void;
    currentTheme?: 'light' | 'dark';
    
    // Cart functions
    addToCart?: (product: any) => void;
    updateCartCount?: () => void;
    openCartSidebar?: () => void;
    closeCartSidebar?: () => void;
    renderCartSidebarItems?: () => void;
    updateCartItemQuantity?: (productId: string, quantity: number) => void;
    removeCartItemSidebar?: (productId: string) => void;
    viewFullCart?: () => void;
    proceedToCheckout?: () => void;
    
    // Menu renderer
    MenuRenderer?: any; // Class constructor from menu-renderer.ts
    
    // Image Fallback utility
    ImageFallback?: {
        getServiceImage: (service: Service, category?: ServiceCategory | null, type?: 'card' | 'hero' | 'detail' | 'avatar' | 'treatment' | 'journey') => string;
        getCategoryImage: (category: ServiceCategory, type?: 'card' | 'hero') => string;
        handleImageError: (imgElement: HTMLImageElement | null, fallbackUrl?: string | null) => void;
        applyImageFallbacks: () => void;
        createImageWithFallback: (src: string, alt?: string, fallback?: string | null) => HTMLImageElement;
        setImageWithFallback: (img: HTMLImageElement | null, src: string, fallbackType?: string) => void;
        DEFAULT_IMAGES: {
            service: string;
            category: string;
            hero: string;
            avatar: string;
            treatment: string;
            journey: string;
        };
        CATEGORY_PLACEHOLDERS: Record<string, string>;
    };
    
    // Base URL
    BASE_URL: string; // Non-optional
    
    // Contact form pre-loaded data
    contactFormData?: {
      locations: Location[];
      services: ServiceCategory[];
    };
    
    // Component loaders (declared in components-loader.ts)
    // loadComponent, loadAllComponents, etc. are defined elsewhere
    // Social SDKs
    FB?: any;
    fbAsyncInit?: () => void;
    google?: any;
  }
}

// ========================================
// COMMON DATA TYPES
// ========================================

export type Language = 'vi' | 'en';

export interface LocalizedString {
  vi: string;
  en: string;
}

export interface TranslatedContent {
  [key: string]: string | TranslatedContent;
}

// ========================================
// SERVICE DATA TYPES
// ========================================

export interface ServiceCategory {
  id: string;
  name: LocalizedString;
  slug: string;
  description: LocalizedString;
  icon: string;
  image: string;
  color?: string;
  services?: Service[];
}

export interface Service {
  id: string;
  categoryId: string;
  name: LocalizedString;
  slug: string;
  shortDescription: LocalizedString;
  description?: LocalizedString;
  benefits?: LocalizedString[];
  highlights?: Array<string | LocalizedString>;
  price: number;
  isFree?: boolean;
  duration: number; // minutes
  image: string;
  gallery?: string[];
  featured?: boolean;
  bestSeller?: boolean;
  hasGift?: boolean;
  tags?: string[];
  
  // Service details (optional)
  overview?: {
    targetAudience?: LocalizedString;
    idealFor?: LocalizedString[];
    process?: LocalizedString[];
  };
  
  // Aftercare (optional)
  aftercare?: {
    skincare?: LocalizedString[];
    dos?: LocalizedString[];
    donts?: LocalizedString[];
    timeline?: LocalizedString[];
    faqs?: Array<{
      question: LocalizedString;
      answer: LocalizedString;
    }>;
  };
  
  // Related services
  relatedServices?: string[]; // Service IDs
  requiredProducts?: string[];
}

export interface ServicesData {
  categories: ServiceCategory[];
  services: Service[];
}

// ========================================
// LOCATION DATA TYPES
// ========================================

export interface LocationAddress {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  full: LocalizedString;
}

export interface Location {
  id: string;
  type?: 'physical' | 'virtual';
  name: LocalizedString;
  slug?: string;
  address: LocationAddress;
  phone: string;
  email: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  isPrimary?: boolean;
  hours?: {
    [key: string]: { // 'monday', 'tuesday', etc.
      open: string;  // '09:00'
      close: string; // '21:00'
      display?: LocalizedString;
    };
  };
  openingHours?: {
    [key: string]: {
      open: string;
      close: string;
    };
  };
  features?: LocalizedString[];
  image?: string;
}

// ========================================
// STAFF/TEAM DATA TYPES
// ========================================

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  role: string;
  avatar: string;
  bio: string;
  specialties: string[];
  experience: string;
  education: string;
  locations: string[];
  languages: string[];
  certifications?: string[];
  achievements?: string[];
  available?: boolean;
  featured?: boolean;
  displayOrder?: number;
  workLocation?: string;
  specialization?: string;
}

// ========================================
// BOOKING DATA TYPES
// ========================================

export interface BookingFormData {
  // Customer info
  name: string;
  phone: string;
  email: string;
  
  // Booking details
  serviceIds: string[];
  locationId: string;
  preferredDate: string; // ISO date string
  preferredTime: string; // 'HH:mm' format
  therapistId?: string;
  
  // Additional
  notes?: string;
  consent?: boolean;
}

export interface TimeSlot {
  time: string; // 'HH:mm'
  available: boolean;
  therapistId?: string;
}

// ========================================
// BLOG DATA TYPES
// ========================================

export interface BlogPost {
  id: string;
  title: LocalizedString;
  slug: string;
  excerpt: LocalizedString;
  content: LocalizedString;
  author: {
    name: string;
    avatar?: string;
    role?: LocalizedString;
  };
  publishedAt: string; // ISO date string
  updatedAt?: string;
  category: string;
  tags: string[];
  featuredImage: string;
  readingTime?: number; // minutes
  views?: number;
  featured?: boolean;
}

export interface BlogCategory {
  id: string;
  name: LocalizedString;
  slug: string;
  description?: LocalizedString;
  count?: number;
}

// ========================================
// REVIEW DATA TYPES
// ========================================

export interface Review {
  id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number; // 1-5
  serviceId?: string;
  locationId?: string;
  content: LocalizedString;
  date: string; // ISO date string
  verified?: boolean;
  photos?: string[];
}

// ========================================
// BEAUTY JOURNEY DATA TYPES
// ========================================

export interface BeautyJourney {
  id: string;
  customerName: string;
  age?: number;
  concern: LocalizedString;
  treatment: LocalizedString;
  duration: string; // '3 months', '6 months'
  story: LocalizedString;
  results: LocalizedString;
  beforeImage: string;
  afterImage: string;
  gallery?: string[];
  serviceIds: string[];
  testimonial?: LocalizedString;
  featured?: boolean;
  
  // Timeline phases
  phases?: Array<{
    phase: number;
    title: LocalizedString;
    description: LocalizedString;
    date: string;
    image?: string;
  }>;
}

// ========================================
// UI COMPONENT TYPES
// ========================================

export interface ModalOptions {
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface CarouselOptions {
  autoplay?: boolean;
  interval?: number;
  loop?: boolean;
  itemsPerView?: number;
  gap?: number;
  navigation?: boolean;
  pagination?: boolean;
}

export interface FilterOptions {
  category?: string;
  priceRange?: [number, number];
  duration?: number;
  tags?: string[];
  searchQuery?: string;
}

export interface SortOption {
  field: string;
  order: 'asc' | 'desc';
}

// ========================================
// API RESPONSE TYPES
// ========================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// ========================================
// FORM VALIDATION TYPES
// ========================================

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

// ========================================
// UTILITY TYPES
// ========================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];
