/**
 * IVY SPA - Category Label Mapping (TypeScript)
 * Maps category page filenames to their translation keys
 * Used for breadcrumbs and navigation
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Language, LocalizedString } from '../../types/global.js';

// ========================================
// TYPES
// ========================================

interface CategoryLabel {
  key: string;
  fallback: LocalizedString;
}

type CategoryLabels = {
  readonly [slug: string]: CategoryLabel;
};

type CategorySlug = 
  | 'facial'
  | 'medical-treatment'
  | 'advanced-treatment'
  | 'anti-aging'
  | 'head-spa'
  | 'body-treatment'
  | 'massage'
  | 'pmu'
  | 'lashes'
  | 'packages'
  | 'waxing'
  | 'laser-hair-removal';

// ========================================
// CATEGORY LABELS MAPPING
// ========================================

const CATEGORY_LABELS: CategoryLabels = {
  'facial': {
    key: 'services.categories.facial',
    fallback: { vi: 'Chăm Sóc Da Chuyên Sâu', en: 'Professional Facials' }
  },
  'medical-treatment': {
    key: 'services.categories.medicalTreatment',
    fallback: { vi: 'Điều Trị Da Y Khoa', en: 'Medical Skin Treatments' }
  },
  'advanced-treatment': {
    key: 'services.categories.advancedTreatment',
    fallback: { vi: 'Điều Trị Da Nâng Cao', en: 'Advanced Treatments' }
  },
  'anti-aging': {
    key: 'services.categories.antiAging',
    fallback: { vi: 'Nâng Cơ & Trẻ Hoá Da', en: 'Anti-Aging & Lifting' }
  },
  'head-spa': {
    key: 'services.categories.headSpa',
    fallback: { vi: 'Head Spa & Gội Dưỡng Sinh', en: 'Head Spa & Hair Care' }
  },
  'body-treatment': {
    key: 'services.categories.bodyTreatment',
    fallback: { vi: 'Chăm Sóc Body', en: 'Body Care' }
  },
  'massage': {
    key: 'services.categories.massage',
    fallback: { vi: 'Massage & Thư Giãn', en: 'Massage & Relaxation' }
  },
  'pmu': {
    key: 'services.categories.pmu',
    fallback: { vi: 'Phun Xăm Thẩm Mỹ', en: 'Permanent Makeup' }
  },
  'lashes': {
    key: 'services.categories.lashes',
    fallback: { vi: 'Nối Mi & Làm Đẹp Mắt', en: 'Lash Extensions & Eye Beauty' }
  },
  'packages': {
    key: 'services.categories.packages',
    fallback: { vi: 'Gói Combo Tiết Kiệm', en: 'Value Packages' }
  },
  'waxing': {
    key: 'services.categories.waxing',
    fallback: { vi: 'Triệt Lông Wax', en: 'Waxing' }
  },
  'laser-hair-removal': {
    key: 'services.categories.laserHairRemoval',
    fallback: { vi: 'Triệt Lông Laser', en: 'Laser Hair Removal' }
  }
} as const;

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get category label for breadcrumb
 * @param categorySlug - Category page filename (e.g., 'facial', 'medical-treatment')
 * @returns Translation key or bilingual object
 */
function getCategoryLabel(categorySlug: string): string | LocalizedString {
  const category = CATEGORY_LABELS[categorySlug];
  
  if (!category) {
    console.warn(`[getCategoryLabel] Unknown category: ${categorySlug}`);
    return categorySlug;
  }
  
  // Try to use i18n translation first
  if (window.i18n && typeof window.i18n.t === 'function') {
    const translated = window.i18n.t(category.key);
    // If translation found (not returning the key itself), return the key
    if (translated !== category.key) {
      return category.key;
    }
  }
  
  // Fallback to bilingual object
  return category.fallback;
}

/**
 * Get category label in specific language
 * @param categorySlug - Category slug
 * @param lang - Language code
 * @returns Translated category name
 */
function getCategoryLabelInLanguage(categorySlug: string, lang: Language): string {
  const category = CATEGORY_LABELS[categorySlug];
  
  if (!category) {
    console.warn(`[getCategoryLabelInLanguage] Unknown category: ${categorySlug}`);
    return categorySlug;
  }
  
  // Try i18n first
  if (window.i18n && typeof window.i18n.t === 'function') {
    const translated = window.i18n.t(category.key, { lang });
    if (translated !== category.key) {
      return translated;
    }
  }
  
  // Fallback to static translation
  return category.fallback[lang];
}

/**
 * Get current category slug from URL
 * @returns Category slug (e.g., 'facial') or null if not on category page
 */
function getCurrentCategory(): string | null {
  const path = window.location.pathname;
  const match = path.match(/services\/([^/]+)\.html/);
  return match && match[1] ? match[1] : null;
}

/**
 * Check if category slug exists in mapping
 * @param slug - Category slug to check
 * @returns True if category exists
 */
function isCategorySlugValid(slug: string): slug is CategorySlug {
  return slug in CATEGORY_LABELS;
}

/**
 * Get all category slugs
 * @returns Array of all category slugs
 */
function getAllCategorySlugs(): CategorySlug[] {
  return Object.keys(CATEGORY_LABELS) as CategorySlug[];
}

/**
 * Get category translation key
 * @param categorySlug - Category slug
 * @returns Translation key or null if not found
 */
function getCategoryTranslationKey(categorySlug: string): string | null {
  const category = CATEGORY_LABELS[categorySlug];
  return category ? category.key : null;
}

// ========================================
// WINDOW GLOBAL EXTENSIONS
// ========================================

declare global {
  interface Window {
    CATEGORY_LABELS: CategoryLabels;
    getCategoryLabel: (categorySlug: string) => string | LocalizedString;
    getCategoryLabelInLanguage: (categorySlug: string, lang: Language) => string;
    getCurrentCategory: () => string | null;
    isCategorySlugValid: (slug: string) => boolean;
    getAllCategorySlugs: () => CategorySlug[];
    getCategoryTranslationKey: (categorySlug: string) => string | null;
  }
}

// ========================================
// EXPORTS & GLOBAL REGISTRATION
// ========================================

// Export for ES6 modules
export {
  CATEGORY_LABELS,
  getCategoryLabel,
  getCategoryLabelInLanguage,
  getCurrentCategory,
  isCategorySlugValid,
  getAllCategorySlugs,
  getCategoryTranslationKey
};

export type {
  CategoryLabel,
  CategoryLabels,
  CategorySlug
};

// Global export for browser
if (typeof window !== 'undefined') {
  window.CATEGORY_LABELS = CATEGORY_LABELS;
  window.getCategoryLabel = getCategoryLabel;
  window.getCategoryLabelInLanguage = getCategoryLabelInLanguage;
  window.getCurrentCategory = getCurrentCategory;
  window.isCategorySlugValid = isCategorySlugValid;
  window.getAllCategorySlugs = getAllCategorySlugs;
  window.getCategoryTranslationKey = getCategoryTranslationKey;
}
