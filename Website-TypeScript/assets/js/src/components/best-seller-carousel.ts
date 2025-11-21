/**
 * Best Seller Carousel Component (TypeScript)
 * Displays featured/best-selling services in a responsive carousel
 * IVY Beauty & Spa
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Service, ServiceCategory, Language } from '@/types/global';

// ========================================
// TYPES
// ========================================

interface CarouselState {
  currentSlide: number;
  slidesPerView: number;
  autoplayInterval: number | null;
  i18nReady: boolean;
}

interface TranslationKeys {
  'bestSeller.badge': string;
  'bestSeller.title': string;
  'bestSeller.subtitle': string;
  'bestSeller.ribbon': string;
  'bestSeller.viewDetails': string;
  'bestSeller.bookNow': string;
}

// ========================================
// STATE
// ========================================

const state: CarouselState = {
  currentSlide: 0,
  slidesPerView: 3,
  autoplayInterval: null,
  i18nReady: false
};

let bestSellerServices: Service[] = [];
let carouselCategories: ServiceCategory[] = [];

const AUTOPLAY_DELAY = 5000;
const MAX_I18N_RETRIES = 5;
const I18N_RETRY_DELAYS = [300, 500, 800, 1200, 2000];

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Check if i18n system is ready
 */
function checkI18nReady(): boolean {
  return !!(window.i18n && typeof window.i18n.t === 'function' && typeof window.i18n.getLanguage === 'function');
}

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
  return window.i18n ? window.i18n.getLanguage() : 'vi';
}

/**
 * Get translation with fallback
 */
function t(key: keyof TranslationKeys): string {
  if (window.i18n && window.i18n.t && typeof window.i18n.t === 'function') {
    const translation = window.i18n.t(key);
    if (translation && translation !== key) {
      return translation;
    }
  }
  
  const fallbacks: TranslationKeys = {
    'bestSeller.badge': 'Dịch Vụ Nổi Bật',
    'bestSeller.title': 'Best Seller Services',
    'bestSeller.subtitle': 'Những dịch vụ được yêu thích nhất',
    'bestSeller.ribbon': 'Best Seller',
    'bestSeller.viewDetails': 'Chi Tiết',
    'bestSeller.bookNow': 'Đặt Lịch'
  };
  
  const fallback = fallbacks[key];
  if (!fallback) {
    console.warn(`[Best Seller Carousel] Translation not found: ${key}`);
  }
  return fallback || key;
}

/**
 * Calculate slides per view based on screen width
 */
function calculateSlidesPerView(): number {
  const width = window.innerWidth;
  if (width >= 1200) return 3;
  if (width >= 768) return 2;
  return 1;
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Initialize Best Seller Carousel
 */
async function initBestSellerCarousel(): Promise<void> {
  console.log('[Best Seller Carousel] Initializing...');
  
  try {
    const baseUrl = window.BASE_URL || '';
    const response = await fetch(`${baseUrl}/assets/data/services.json`);
    
    if (!response.ok) {
      throw new Error(`Failed to load services: ${response.status}`);
    }
    
    const data = await response.json();
    const { categories = [], services = [] } = data;
    
    // Filter best seller services - MUST have name AND image AND price >= 200
    bestSellerServices = services
      .filter((service: Service) => 
        service.name && 
        service.image && 
        typeof service.price === 'number' && 
        service.price >= 200 &&
        service.description
      )
      .slice(0, 8);
    
    console.log('[Best Seller Carousel] Found', bestSellerServices.length, 'best seller services');
    
    if (bestSellerServices.length === 0) {
      console.warn('[Best Seller Carousel] No best seller services found');
      return;
    }
    
    carouselCategories = categories;
    
    // Wait for i18n before initial render
    if (!checkI18nReady()) {
      console.log('[Best Seller Carousel] Waiting for i18n to be ready...');
      
      const onI18nReady = (): void => {
        console.log('[Best Seller Carousel] i18n is now ready, rendering with translations...');
        state.i18nReady = true;
        renderCarousel();
        updateHeaderText();
        document.removeEventListener('i18nReady', onI18nReady);
      };
      
      document.addEventListener('i18nReady', onI18nReady);
      
      // Retry mechanism
      let retryCount = 0;
      const retryI18nCheck = (): void => {
        if (!state.i18nReady && checkI18nReady()) {
          console.log(`[Best Seller Carousel] i18n ready detected via retry ${retryCount + 1}, re-rendering...`);
          state.i18nReady = true;
          renderCarousel();
          updateHeaderText();
          return;
        }
        
        retryCount++;
        if (retryCount < MAX_I18N_RETRIES) {
          setTimeout(retryI18nCheck, I18N_RETRY_DELAYS[retryCount]);
        } else {
          console.warn('[Best Seller Carousel] i18n not ready after max retries, using fallback');
        }
      };
      
      setTimeout(retryI18nCheck, I18N_RETRY_DELAYS[0]);
      renderCarousel();
    } else {
      console.log('[Best Seller Carousel] i18n already ready at init');
      state.i18nReady = true;
      renderCarousel();
    }
    
    updateCarouselControls();
    window.addEventListener('resize', handleResize);
    startAutoplay();
    
    // Subscribe to language changes
    if (window.i18n) {
      window.i18n.subscribe(() => {
        console.log('[Best Seller Carousel] Language changed, waiting before re-rendering...');
        setTimeout(() => {
          console.log('[Best Seller Carousel] Re-rendering with new language...');
          renderCarousel();
          updateHeaderText();
        }, 100);
      });
    }
    
    console.log('[Best Seller Carousel] ✅ Initialized successfully');
    
  } catch (error) {
    console.error('[Best Seller Carousel] Error initializing:', error);
  }
}

// ========================================
// RENDERING
// ========================================

/**
 * Render carousel
 */
function renderCarousel(): void {
  const container = document.querySelector('.carousel-track');
  if (!container) {
    console.warn('[Best Seller Carousel] Carousel container not found');
    return;
  }
  
  const lang = getCurrentLanguage();
  const baseUrl = window.BASE_URL || '';
  
  container.innerHTML = bestSellerServices.map((service, index) => {
    const serviceName = service.name?.[lang] || service.name?.vi || 'Service';
    const description = service.description?.[lang] || service.description?.vi || '';
    const category = carouselCategories.find(c => c.id === service.categoryId);
    const categoryName = category?.name?.[lang] || category?.name?.vi || 'Services';
    const categoryIcon = category?.icon || 'spa';
    const imageUrl = service.image || '';
    
    return `
      <div class="carousel-slide">
        <div class="best-seller-card" data-card-index="${index}">
          <div class="card-image-wrapper">
            <img src="${imageUrl}" 
                 alt="${serviceName}"
                 loading="lazy"
                 onerror="handleCarouselImageError(this, '${categoryIcon}')">
            <div class="best-seller-ribbon">
              <span class="material-icons">star</span>
              <span>${t('bestSeller.ribbon')}</span>
            </div>
          </div>
          
          <!-- Single content card with all info -->
          <div class="card-content">
            <div class="card-category">
              <span class="material-icons">${categoryIcon}</span>
              <span>${categoryName}</span>
            </div>
            
            <h3 class="card-title">${serviceName}</h3>
            
            <p class="card-description">${description}</p>
            
            <div class="card-meta">
              ${service.duration ? `
                <div class="card-duration">
                  <span class="material-icons">schedule</span>
                  <span>${service.duration} phút</span>
                </div>
              ` : '<div></div>'}
              
              <div class="card-price">${service.isFree ? 'Miễn phí' : `$${service.price?.toLocaleString('en-CA') || 0}`}</div>
            </div>
            
            <div class="card-footer">
              <a href="${baseUrl}/service-detail.html?id=${service.id}" class="btn btn-secondary">
                <span class="material-icons">info</span>
                <span>${t('bestSeller.viewDetails')}</span>
              </a>
              <button class="btn btn-primary" onclick="event.stopPropagation(); if (window.openBookingModalWithService) { window.openBookingModalWithService('${service.id}'); } else { console.error('Booking modal not available'); }">
                <span class="material-icons">calendar_month</span>
                <span>${t('bestSeller.bookNow')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  addCardTouchListeners();
}

/**
 * Update header text
 */
function updateHeaderText(): void {
  const titleEl = document.querySelector<HTMLElement>('.best-seller-title');
  const subtitleEl = document.querySelector<HTMLElement>('.best-seller-subtitle');
  
  if (titleEl) titleEl.textContent = t('bestSeller.title');
  if (subtitleEl) subtitleEl.textContent = t('bestSeller.subtitle');
}

/**
 * Update carousel controls (dots, buttons)
 */
function updateCarouselControls(): void {
  state.slidesPerView = calculateSlidesPerView();
  const totalSlides = Math.ceil(bestSellerServices.length / state.slidesPerView);
  
  // Update dots
  const dotsContainer = document.querySelector('.carousel-dots');
  if (dotsContainer) {
    dotsContainer.innerHTML = Array.from({ length: totalSlides }, (_, i) => 
      `<div class="carousel-dot ${i === state.currentSlide ? 'active' : ''}" 
           onclick="goToSlide(${i})"></div>`
    ).join('');
  }
  
  // Don't disable buttons - allow infinite loop
  // Buttons are always enabled for continuous navigation
}

// ========================================
// NAVIGATION
// ========================================

/**
 * Navigate carousel
 */
function navigateCarousel(direction: number): void {
  stopAutoplay();
  console.log('[Carousel] Manual navigation - autoplay paused temporarily');
  
  const totalSlides = Math.ceil(bestSellerServices.length / state.slidesPerView);
  
  // Loop navigation: go to end if at start going back, go to start if at end going forward
  state.currentSlide += direction;
  if (state.currentSlide < 0) {
    state.currentSlide = totalSlides - 1;
  } else if (state.currentSlide >= totalSlides) {
    state.currentSlide = 0;
  }
  
  const track = document.querySelector<HTMLElement>('.carousel-track');
  if (track) {
    track.style.transform = `translateX(-${state.currentSlide * 100}%)`;
  }
  
  updateCarouselControls();
  
  // Resume autoplay after 3 seconds
  setTimeout(() => {
    console.log('[Carousel] Resuming autoplay');
    startAutoplay();
  }, 3000);
}

/**
 * Go to specific slide
 */
function goToSlide(index: number): void {
  stopAutoplay();
  console.log('[Carousel] Dot clicked - autoplay paused temporarily');
  
  state.currentSlide = index;
  const track = document.querySelector<HTMLElement>('.carousel-track');
  if (track) {
    track.style.transform = `translateX(-${state.currentSlide * 100}%)`;
  }
  updateCarouselControls();
  
  // Resume autoplay after 3 seconds
  setTimeout(() => {
    console.log('[Carousel] Resuming autoplay');
    startAutoplay();
  }, 3000);
}

// ========================================
// AUTOPLAY
// ========================================

/**
 * Start autoplay
 */
function startAutoplay(): void {
  if (state.autoplayInterval !== null) return;
  
  state.autoplayInterval = window.setInterval(() => {
    const totalSlides = Math.ceil(bestSellerServices.length / state.slidesPerView);
    if (state.currentSlide < totalSlides - 1) {
      navigateCarousel(1);
    } else {
      state.currentSlide = 0;
      goToSlide(0);
    }
  }, AUTOPLAY_DELAY);
}

/**
 * Stop autoplay
 */
function stopAutoplay(): void {
  if (state.autoplayInterval !== null) {
    clearInterval(state.autoplayInterval);
    state.autoplayInterval = null;
  }
}

// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Handle window resize
 */
function handleResize(): void {
  const newSlidesPerView = calculateSlidesPerView();
  if (newSlidesPerView !== state.slidesPerView) {
    state.slidesPerView = newSlidesPerView;
    state.currentSlide = 0;
    goToSlide(0);
    updateCarouselControls();
  }
}

/**
 * Handle carousel image error
 */
function handleCarouselImageError(img: HTMLImageElement, icon: string = 'spa'): void {
  const container = img.parentElement;
  if (!container) return;
  
  container.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(10, 186, 181, 0.08) 0%, rgba(191, 152, 80, 0.08) 100%);">
      <span class="material-icons" style="font-size: 80px; color: var(--color-primary, #0ABAB5); opacity: 0.4;">${icon}</span>
    </div>
    <div class="best-seller-ribbon">
      <span class="material-icons">star</span>
      <span>${t('bestSeller.ribbon')}</span>
    </div>
  `;
}

/**
 * Add touch listeners to cards
 */
function addCardTouchListeners(): void {
  const cards = document.querySelectorAll<HTMLElement>('.best-seller-card');
  const carouselContainer = document.querySelector<HTMLElement>('.carousel-wrapper');
  
  // Pause autoplay on hover
  if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', () => {
      stopAutoplay();
      console.log('[Carousel] Autoplay paused - user hovering');
    });
    
    carouselContainer.addEventListener('mouseleave', () => {
      startAutoplay();
      console.log('[Carousel] Autoplay resumed');
    });
  }
  
  cards.forEach(card => {
    card.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.btn') || target.closest('a')) return;
      
      if (window.innerWidth <= 768 || 'ontouchstart' in window) {
        e.preventDefault();
        stopAutoplay();
        
        cards.forEach(otherCard => {
          if (otherCard !== card) {
            otherCard.classList.remove('show-description');
          }
        });
        
        card.classList.toggle('show-description');
        
        setTimeout(() => startAutoplay(), 3000);
      }
    });
    
    if (window.innerWidth > 768) {
      card.addEventListener('mouseenter', function() {
        this.classList.add('show-description');
        stopAutoplay();
      });
      
      card.addEventListener('mouseleave', function() {
        this.classList.remove('show-description');
        startAutoplay();
      });
    }
  });
}

/**
 * Close all descriptions when clicking outside
 */
document.addEventListener('click', (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (!target.closest('.best-seller-card')) {
    document.querySelectorAll('.best-seller-card').forEach(card => {
      card.classList.remove('show-description');
    });
  }
});

/**
 * Open booking modal with service
 */
function openBookingWithService(serviceId: string): void {
  console.log('[Carousel] Opening booking with service:', serviceId);
  if (window.openBookingModalWithService) {
    window.openBookingModalWithService(serviceId);
  } else {
    console.error('[Carousel] openBookingModalWithService not found');
    if (window.openBookingModal) {
      window.openBookingModal();
    }
  }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize when ready
 */
async function init(): Promise<void> {
  console.log('[Best Seller Carousel] Script loaded, checking initialization conditions...');
  
  if (document.readyState === 'loading') {
    await new Promise<void>(resolve => document.addEventListener('DOMContentLoaded', () => resolve()));
  }
  console.log('[Best Seller Carousel] DOM ready');
  
  if (!checkI18nReady()) {
    console.log('[Best Seller Carousel] Waiting for i18n to be available...');
    await new Promise<void>((resolve) => {
      let attempts = 0;
      const maxAttempts = 100;
      
      const checkInterval = setInterval(() => {
        attempts++;
        if (checkI18nReady()) {
          console.log('[Best Seller Carousel] i18n now available after', attempts * 50, 'ms');
          clearInterval(checkInterval);
          resolve();
        } else if (attempts >= maxAttempts) {
          console.warn('[Best Seller Carousel] i18n not available after 5s, continuing anyway');
          clearInterval(checkInterval);
          resolve();
        }
      }, 50);
    });
  } else {
    console.log('[Best Seller Carousel] i18n already available');
  }
  
  initBestSellerCarousel();
}

// Stop autoplay when page is hidden
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAutoplay();
  } else {
    startAutoplay();
  }
});

// ========================================
// WINDOW GLOBALS
// ========================================

window.navigateCarousel = navigateCarousel;
window.goToSlide = goToSlide;
window.openBookingWithService = openBookingWithService;
window.handleCarouselImageError = handleCarouselImageError;

// ========================================
// AUTO-INITIALIZE
// ========================================

init();

// ========================================
// EXPORTS
// ========================================

export {
  initBestSellerCarousel,
  navigateCarousel,
  goToSlide,
  startAutoplay,
  stopAutoplay
};
