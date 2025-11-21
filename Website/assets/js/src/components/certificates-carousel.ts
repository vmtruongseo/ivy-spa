/**
 * Certificates Carousel Component (TypeScript)
 * 3D carousel with drag support for displaying certifications
 * IVY Beauty & Spa
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

// ========================================
// TYPES
// ========================================

interface CarouselConfig {
  desktop: number;
  tablet: number;
  mobile: number;
}

interface CarouselState {
  currentIndex: number;
  totalItems: number;
  itemsPerView: number;
  isDragging: boolean;
  startPos: number;
  currentTranslate: number;
  prevTranslate: number;
  autoplayTimer: number | null;
}

interface CarouselElements {
  slider: HTMLElement | null;
  sliderWrapper: HTMLElement | null;
  items: NodeListOf<Element>;
  prevBtn: HTMLElement | null;
  nextBtn: HTMLElement | null;
  dots: NodeListOf<Element>;
}

// ========================================
// CONFIGURATION
// ========================================

const AUTOPLAY_INTERVAL = 4000; // 4 seconds
const ITEMS_PER_VIEW: CarouselConfig = {
  desktop: 3,
  tablet: 2,
  mobile: 1
};
const DRAG_THRESHOLD = 50; // pixels
const RESIZE_DEBOUNCE = 250; // milliseconds

// ========================================
// STATE
// ========================================

const state: CarouselState = {
  currentIndex: 0,
  totalItems: 0,
  itemsPerView: 3,
  isDragging: false,
  startPos: 0,
  currentTranslate: 0,
  prevTranslate: 0,
  autoplayTimer: null
};

const elements: CarouselElements = {
  slider: null,
  sliderWrapper: null,
  items: document.querySelectorAll('.certificate-item'), // Will be updated in init
  prevBtn: null,
  nextBtn: null,
  dots: document.querySelectorAll('.cert-dot') // Will be updated in init
};

let resizeTimer: number | undefined;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize certificates carousel
 */
function initCertificatesCarousel(): void {
  console.log('[Certificates Carousel] Initializing...');
  
  elements.sliderWrapper = document.querySelector('.certificates-slider-wrapper');
  elements.slider = document.querySelector('.certificates-slider');
  
  if (!elements.slider) {
    console.warn('[Certificates Carousel] Slider element not found');
    return;
  }
  
  elements.items = elements.slider.querySelectorAll('.certificate-item');
  elements.prevBtn = document.querySelector('.certificate-prev');
  elements.nextBtn = document.querySelector('.certificate-next');
  elements.dots = document.querySelectorAll('.cert-dot');
  
  state.totalItems = elements.items.length;
  
  console.log('[Certificates Carousel] Found', state.totalItems, 'certificate items');
  
  // Setup responsive items per view
  updateItemsPerView();
  
  // Setup event listeners
  if (elements.prevBtn) {
    elements.prevBtn.addEventListener('click', previousSlide);
  }
  
  if (elements.nextBtn) {
    elements.nextBtn.addEventListener('click', nextSlide);
  }
  
  // Dot navigation
  elements.dots.forEach(dot => {
    dot.addEventListener('click', function(this: Element) {
      const htmlElement = this as HTMLElement;
      const indexStr = htmlElement.dataset['index'];
      if (indexStr !== undefined) {
        const index = parseInt(indexStr, 10);
        goToSlide(index);
      }
    });
  });
  
  // Mouse/Touch drag events
  elements.slider.addEventListener('mousedown', dragStart as EventListener);
  elements.slider.addEventListener('touchstart', dragStart as EventListener);
  elements.slider.addEventListener('mousemove', drag as EventListener);
  elements.slider.addEventListener('touchmove', drag as EventListener);
  elements.slider.addEventListener('mouseup', dragEnd);
  elements.slider.addEventListener('touchend', dragEnd);
  elements.slider.addEventListener('mouseleave', dragEnd);
  
  // Prevent context menu on long press
  elements.slider.addEventListener('contextmenu', (e: Event) => e.preventDefault());
  
  // Pause autoplay on hover
  if (elements.sliderWrapper) {
    elements.sliderWrapper.addEventListener('mouseenter', pauseAutoplay);
    elements.sliderWrapper.addEventListener('mouseleave', resumeAutoplay);
  }
  
  // Window resize (debounced)
  window.addEventListener('resize', debouncedResize);
  
  // Start autoplay
  startAutoplay();
  
  console.log('[Certificates Carousel] ✅ Initialized successfully');
}

// ========================================
// SLIDE NAVIGATION
// ========================================

/**
 * Go to specific slide
 */
function goToSlide(index: number): void {
  // Prevent going beyond bounds
  const maxIndex = Math.max(0, state.totalItems - state.itemsPerView);
  state.currentIndex = Math.max(0, Math.min(index, maxIndex));
  
  updateSliderPosition();
  updateDots();
  resetAutoplay();
}

/**
 * Next slide
 */
function nextSlide(): void {
  const maxIndex = Math.max(0, state.totalItems - state.itemsPerView);
  
  if (state.currentIndex >= maxIndex) {
    goToSlide(0); // Loop back to start
  } else {
    goToSlide(state.currentIndex + 1);
  }
}

/**
 * Previous slide
 */
function previousSlide(): void {
  if (state.currentIndex <= 0) {
    const maxIndex = Math.max(0, state.totalItems - state.itemsPerView);
    goToSlide(maxIndex); // Loop to end
  } else {
    goToSlide(state.currentIndex - 1);
  }
}

// ========================================
// UI UPDATES
// ========================================

/**
 * Update items per view based on viewport
 */
function updateItemsPerView(): void {
  const width = window.innerWidth;
  
  if (width >= 1024) {
    state.itemsPerView = ITEMS_PER_VIEW.desktop;
  } else if (width >= 768) {
    state.itemsPerView = ITEMS_PER_VIEW.tablet;
  } else {
    state.itemsPerView = ITEMS_PER_VIEW.mobile;
  }
  
  updateSliderPosition();
}

/**
 * Update slider position
 */
function updateSliderPosition(): void {
  if (!elements.slider || elements.items.length === 0) return;
  
  const firstItem = elements.items[0] as HTMLElement;
  if (!firstItem) return;
  
  const itemWidth = firstItem.offsetWidth;
  const gap = 24; // Match CSS gap
  const translateX = -(state.currentIndex * (itemWidth + gap));
  
  elements.slider.style.transform = `translateX(${translateX}px)`;
  state.prevTranslate = translateX;
  state.currentTranslate = translateX;
}

/**
 * Update dot indicators
 */
function updateDots(): void {
  elements.dots.forEach((dot, index) => {
    if (index === state.currentIndex) {
      dot.classList.add('cert-dot-active');
    } else {
      dot.classList.remove('cert-dot-active');
    }
  });
}

// ========================================
// DRAG FUNCTIONALITY
// ========================================

/**
 * Get position from mouse/touch event
 */
function getPositionX(e: MouseEvent | TouchEvent): number {
  if (e.type.includes('mouse')) {
    return (e as MouseEvent).pageX;
  } else {
    const touchEvent = e as TouchEvent;
    return touchEvent.touches[0]?.clientX || 0;
  }
}

/**
 * Drag start
 */
function dragStart(e: MouseEvent | TouchEvent): void {
  state.isDragging = true;
  state.startPos = getPositionX(e);
  
  if (elements.slider) {
    elements.slider.style.transition = 'none';
    elements.slider.style.cursor = 'grabbing';
  }
}

/**
 * Dragging
 */
function drag(e: MouseEvent | TouchEvent): void {
  if (!state.isDragging || !elements.slider) return;
  
  const currentPosition = getPositionX(e);
  const diff = currentPosition - state.startPos;
  
  state.currentTranslate = state.prevTranslate + diff;
  elements.slider.style.transform = `translateX(${state.currentTranslate}px)`;
}

/**
 * Drag end
 */
function dragEnd(): void {
  if (!state.isDragging) return;
  
  state.isDragging = false;
  
  if (elements.slider) {
    elements.slider.style.transition = '';
    elements.slider.style.cursor = 'grab';
  }
  
  const movedBy = state.currentTranslate - state.prevTranslate;
  
  // If moved enough, change slide
  if (movedBy < -DRAG_THRESHOLD) {
    nextSlide();
  } else if (movedBy > DRAG_THRESHOLD) {
    previousSlide();
  } else {
    updateSliderPosition();
  }
}

// ========================================
// AUTOPLAY
// ========================================

/**
 * Start autoplay
 */
function startAutoplay(): void {
  if (state.autoplayTimer !== null) return;
  
  state.autoplayTimer = window.setInterval(() => {
    nextSlide();
  }, AUTOPLAY_INTERVAL);
}

/**
 * Pause autoplay
 */
function pauseAutoplay(): void {
  if (state.autoplayTimer !== null) {
    clearInterval(state.autoplayTimer);
    state.autoplayTimer = null;
  }
}

/**
 * Resume autoplay
 */
function resumeAutoplay(): void {
  if (state.autoplayTimer === null) {
    startAutoplay();
  }
}

/**
 * Reset autoplay timer
 */
function resetAutoplay(): void {
  pauseAutoplay();
  resumeAutoplay();
}

// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Handle window resize
 */
function handleResize(): void {
  updateItemsPerView();
  updateDots();
}

/**
 * Debounced resize handler
 */
function debouncedResize(): void {
  if (resizeTimer !== undefined) {
    clearTimeout(resizeTimer);
  }
  resizeTimer = window.setTimeout(handleResize, RESIZE_DEBOUNCE);
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize when DOM is ready
 */
function init(): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCertificatesCarousel);
  } else {
    initCertificatesCarousel();
  }
}

// Cleanup before unload
window.addEventListener('beforeunload', () => {
  pauseAutoplay();
});

// ========================================
// AUTO-INITIALIZE
// ========================================

init();

// ========================================
// EXPORTS
// ========================================

export {
  initCertificatesCarousel,
  goToSlide,
  nextSlide,
  previousSlide,
  startAutoplay,
  pauseAutoplay
};
