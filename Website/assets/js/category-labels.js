/**
 * Category Label Mapping for Breadcrumb
 * Maps category page filenames to their translation keys in menu-structure.json
 */

const CATEGORY_LABELS = {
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
};

/**
 * Get category label for breadcrumb
 * @param {string} categorySlug - Category page filename (e.g., 'facial', 'medical-treatment')
 * @returns {string|object} Translation key or bilingual object
 */
function getCategoryLabel(categorySlug) {
  const category = CATEGORY_LABELS[categorySlug];
  if (!category) {
    console.warn(`[getCategoryLabel] Unknown category: ${categorySlug}`);
    return categorySlug;
  }
  
  // Try to use translation key first
  if (window.i18n && typeof window.i18n.t === 'function') {
    const translated = window.i18n.t(category.key);
    // If translation found, return key
    if (translated !== category.key) {
      return category.key;
    }
  }
  
  // Fallback to bilingual object
  return category.fallback;
}

/**
 * Get current category slug from URL
 * @returns {string} Category slug (e.g., 'facial')
 */
function getCurrentCategory() {
  const path = window.location.pathname;
  const match = path.match(/services\/([^/]+)\.html/);
  return match ? match[1] : null;
}

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATEGORY_LABELS, getCategoryLabel, getCurrentCategory };
}

// Global export for browser
if (typeof window !== 'undefined') {
  window.getCategoryLabel = getCategoryLabel;
  window.getCurrentCategory = getCurrentCategory;
  window.CATEGORY_LABELS = CATEGORY_LABELS;
}
