/**
 * Quick View Modal - Service Preview (TypeScript)
 * IVY Beauty & Spa
 * 
 * Allows users to quickly preview service details without navigating away
 * Supports bilingual content (VI/EN) and dark mode
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Service, ServiceCategory, Language, LocalizedString } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPES
// ========================================

interface ServicesData {
  categories: ServiceCategory[];
  services: Service[];
}

interface PriceRange {
  from?: number;
  to?: number;
}

// ========================================
// STATE
// ========================================

let currentServiceId: string | null = null;
let servicesData: ServicesData | null = null;
let isModalOpen: boolean = false;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize Quick View System
 */
function initQuickView(): void {
  console.log('[Quick View] Initializing...');
  
  loadServicesData();
  
  // Event delegation for quick view buttons
  document.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const btn = target.closest<HTMLElement>('.btn-quick-view');
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      const serviceId = btn.dataset['serviceId'];
      if (serviceId) {
        openQuickView(serviceId);
      }
    }
  });
  
  // Close on Escape key
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isModalOpen) {
      closeQuickView();
    }
  });
  
  // Handle language change
  document.addEventListener('languageChanged', () => {
    if (isModalOpen && currentServiceId) {
      const service = servicesData?.services.find(s => s.id === currentServiceId);
      if (service) {
        renderQuickView(service);
      }
    }
  });
  
  console.log('[Quick View] ✅ Initialized');
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load services data from Repository
 */
async function loadServicesData(): Promise<ServicesData | null> {
  try {
    // Use ServiceRepository to fetch data
    const services = await serviceRepository.getAllServices();
    const categories = await serviceRepository.getAllCategories();
    
    const data: ServicesData = {
      services,
      categories
    };
    
    servicesData = data;
    console.log('[Quick View] Services data loaded:', data.services.length, 'services');
    
    return data;
  } catch (error) {
    console.error('[Quick View] Error loading services:', error);
    return null;
  }
}

// ========================================
// MODAL CONTROL
// ========================================

/**
 * Open Quick View Modal
 */
async function openQuickView(serviceId: string): Promise<void> {
  console.log('[Quick View] Opening for service:', serviceId);
  currentServiceId = serviceId;
  
  const modal = document.getElementById('quickViewModal');
  if (!modal) {
    console.error('[Quick View] Modal element not found. Did you include service-quick-view-modal.html?');
    return;
  }
  
  // Show modal with loading state
  modal.style.display = 'flex';
  isModalOpen = true;
  showLoading();
  
  // Prevent body scroll
  document.body.style.overflow = 'hidden';
  
  // Fetch service data if not loaded
  if (!servicesData) {
    await loadServicesData();
  }
  
  if (!servicesData) {
    console.error('[Quick View] Failed to load services data');
    closeQuickView();
    return;
  }
  
  // Find service
  const service = servicesData.services.find(s => s.id === serviceId);
  if (!service) {
    console.error('[Quick View] Service not found:', serviceId);
    closeQuickView();
    return;
  }
  
  // Render service data
  setTimeout(() => {
    renderQuickView(service);
  }, 300);
}

/**
 * Close Quick View Modal
 */
function closeQuickView(): void {
  const modal = document.getElementById('quickViewModal');
  if (modal) {
    modal.style.display = 'none';
    currentServiceId = null;
    isModalOpen = false;
  }
  
  document.body.style.overflow = '';
  console.log('[Quick View] Closed');
}

/**
 * Show loading state
 */
function showLoading(): void {
  const loading = document.querySelector<HTMLElement>('.quick-view-loading');
  const content = document.querySelector<HTMLElement>('.quick-view-content');
  
  if (loading) loading.style.display = 'block';
  if (content) content.style.display = 'none';
}

// ========================================
// RENDERING
// ========================================

/**
 * Render Quick View with service data
 */
function renderQuickView(service: Service): void {
  const lang = getCurrentLanguage();
  
  // Get category info
  const category = servicesData?.categories.find(c => c.id === service.categoryId);
  const categoryName = category ? (category.name[lang] || category.name.vi) : '';
  
  // Service name
  const serviceName = service.name[lang] || service.name.vi;
  
  // Description (truncate to 250 chars for quick view)
  const description = service.description?.[lang] || service.description?.vi || '';
  const shortDesc = description.length > 250 
    ? description.substring(0, 250) + '...' 
    : description;
  
  // Price
  const price = formatPrice(service.price, service.isFree, lang);
  
  // Duration
  let duration = '';
  if (typeof service.duration === 'number') {
    duration = `${service.duration} ${lang === 'vi' ? 'phút' : 'min'}`;
  } else if (typeof service.duration === 'string') {
    duration = service.duration;
  } else if (service.duration && typeof service.duration === 'object') {
    const durationObj = service.duration as { vi?: string; en?: string };
    duration = durationObj[lang] || durationObj.vi || (lang === 'vi' ? 'Liên hệ' : 'Contact');
  } else {
    duration = lang === 'vi' ? 'Liên hệ' : 'Contact';
  }
  
  // Image
  const baseUrl = window.BASE_URL || '';
  let imageUrl = service.image || (category ? category.image : null);
  
  // Fallback to placeholder
  if (!imageUrl || imageUrl === 'https://via.placeholder.com/800x600') {
    imageUrl = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=600&fit=crop';
  }
  
  // Ensure proper URL format
  if (imageUrl && !imageUrl.startsWith('http')) {
    imageUrl = baseUrl + imageUrl;
  }
  
  // Update DOM elements
  const categoryEl = document.querySelector<HTMLElement>('.quick-view-header .service-category');
  const nameEl = document.querySelector<HTMLElement>('.quick-view-header .service-name');
  const imageEl = document.querySelector<HTMLImageElement>('.quick-view-gallery img');
  const priceEl = document.querySelector<HTMLElement>('.info-item .value.price');
  const durationEl = document.querySelector<HTMLElement>('.info-item .value.duration');
  const descEl = document.querySelector<HTMLElement>('.service-description');
  const highlightsList = document.querySelector<HTMLElement>('.highlights-list');
  const detailsLink = document.querySelector<HTMLAnchorElement>('.full-details-link');
  
  if (categoryEl) categoryEl.textContent = categoryName;
  if (nameEl) nameEl.textContent = serviceName;
  
  if (imageEl) {
    imageEl.src = imageUrl;
    imageEl.alt = serviceName;
  }
  
  if (priceEl) priceEl.textContent = price;
  if (durationEl) durationEl.textContent = duration;
  if (descEl) descEl.textContent = shortDesc;
  
  // Highlights
  if (highlightsList) {
    if (service.highlights && service.highlights.length > 0) {
      highlightsList.innerHTML = service.highlights
        .slice(0, 5)
        .map((h: string | LocalizedString) => {
          let text: string;
          if (typeof h === 'string') {
            text = h;
          } else if (typeof h === 'object' && h !== null) {
            const highlight = h as LocalizedString;
            text = highlight[lang] || highlight.vi || '';
          } else {
            text = String(h);
          }
          return `<li>${text}</li>`;
        })
        .join('');
    } else {
      // Default highlights
      const defaults = lang === 'vi' 
        ? ['Chuyên gia tư vấn 1-1', 'Công nghệ hiện đại', 'Bảo hành dài hạn', 'An toàn tuyệt đối']
        : ['1-on-1 Expert Consultation', 'Advanced Technology', 'Long-term Warranty', 'Absolute Safety'];
      
      highlightsList.innerHTML = defaults.map(text => `<li>${text}</li>`).join('');
    }
  }
  
  // Full details link
  if (detailsLink) {
    detailsLink.href = `${baseUrl}/service-detail.html?id=${service.id}`;
  }
  
  // Hide loading, show content
  const loading = document.querySelector<HTMLElement>('.quick-view-loading');
  const content = document.querySelector<HTMLElement>('.quick-view-content');
  
  if (loading) loading.style.display = 'none';
  if (content) content.style.display = 'block';
  
  console.log('[Quick View] ✅ Rendered:', serviceName);
}

// ========================================
// BOOKING INTEGRATION
// ========================================

/**
 * Book from Quick View
 * Opens booking modal with pre-selected service
 */
function bookFromQuickView(): void {
  if (!currentServiceId) {
    console.warn('[Quick View] No service selected for booking');
    return;
  }
  
  console.log('[Quick View] Booking service:', currentServiceId);
  
  closeQuickView();
  
  // Open booking modal with service pre-selected
  if (window.openBookingModalWithService) {
    setTimeout(() => {
      window.openBookingModalWithService!(currentServiceId!);
    }, 200);
  } else {
    console.error('[Quick View] Booking modal function not found');
  }
}

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
  // Check i18n system first
  if (window.i18n && typeof window.i18n.getLanguage === 'function') {
    return window.i18n.getLanguage();
  }
  
  // Fallback to localStorage
  const stored = localStorage.getItem('ivy_language');
  if (stored === 'en' || stored === 'vi') {
    return stored as Language;
  }
  
  return 'vi';
}

/**
 * Format price for display
 */
function formatPrice(price: number | PriceRange | undefined, isFree?: boolean, lang: Language = 'vi'): string {
  // Free service
  if (isFree) {
    return lang === 'vi' ? 'Miễn Phí' : 'Free';
  }
  
  // No price set
  if (!price || price === 0) {
    return lang === 'vi' ? 'Liên hệ' : 'Contact';
  }
  
  // Price range (object with from/to)
  if (typeof price === 'object') {
    const priceRange = price as PriceRange;
    if (priceRange.from && priceRange.to) {
      return `$${priceRange.from.toLocaleString('en-CA')} - $${priceRange.to.toLocaleString('en-CA')}`;
    }
    if (priceRange.from) {
      return `${lang === 'vi' ? 'Từ' : 'From'} $${priceRange.from.toLocaleString('en-CA')}`;
    }
  }
  
  // Single price
  if (typeof price === 'number') {
    return `$${price.toLocaleString('en-CA')}`;
  }
  
  return lang === 'vi' ? 'Liên hệ' : 'Contact';
}

// ========================================
// WINDOW GLOBALS
// ========================================

window.openQuickView = openQuickView;
window.closeQuickView = closeQuickView;
window.bookFromQuickView = bookFromQuickView;
window.initQuickView = initQuickView;

// ========================================
// AUTO-INITIALIZE
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuickView);
} else {
  initQuickView();
}

console.log('[Quick View Modal] Script loaded ✓');

// ========================================
// EXPORTS
// ========================================

export {
  initQuickView,
  openQuickView,
  closeQuickView,
  bookFromQuickView
};
