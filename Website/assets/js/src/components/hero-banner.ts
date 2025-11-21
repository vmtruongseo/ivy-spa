/**
 * Hero Banner Slider
 * Auto-rotating 3 slides with manual controls
 * Interval: 5 seconds
 * 
 * @module components/hero-banner
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// CONFIGURATION
// ========================================

const SLIDE_INTERVAL = 5000; // 5 seconds
const TRANSITION_DURATION = 1000; // 1 second

// ========================================
// STATE
// ========================================

let currentSlide = 1;
let totalSlides = 3;
let isTransitioning = false;
let autoplayTimer: number | null = null;

// ========================================
// DOM ELEMENTS
// ========================================

let slider: HTMLElement | null;
let slides: NodeListOf<HTMLElement>;
let indicators: NodeListOf<HTMLElement>;
let prevBtn: HTMLElement | null;
let nextBtn: HTMLElement | null;

// ========================================
// CORE FUNCTIONS
// ========================================

/**
 * Go to specific slide
 */
function goToSlide(slideNumber: number): void {
    if (isTransitioning || slideNumber === currentSlide) return;
    
    isTransitioning = true;
    
    // Remove active class from current slide
    slides.forEach(slide => {
        slide.classList.remove('hero-slide-active');
    });
    
    // Add active class to target slide
    const targetSlide = slider?.querySelector<HTMLElement>(`[data-slide="${slideNumber}"]`);
    if (targetSlide) {
        targetSlide.classList.add('hero-slide-active');
    }
    
    // Update indicators
    updateIndicators(slideNumber);
    
    // Update current slide
    currentSlide = slideNumber;
    
    // Allow next transition after animation completes
    setTimeout(() => {
        isTransitioning = false;
    }, TRANSITION_DURATION);
    
    // Reset autoplay
    resetAutoplay();
}

/**
 * Next slide
 */
function nextSlide(): void {
    const next = currentSlide >= totalSlides ? 1 : currentSlide + 1;
    goToSlide(next);
}

/**
 * Previous slide
 */
function previousSlide(): void {
    const prev = currentSlide <= 1 ? totalSlides : currentSlide - 1;
    goToSlide(prev);
}

/**
 * Update indicator active state
 */
function updateIndicators(slideNumber: number): void {
    indicators.forEach(indicator => {
        const indicatorSlide = parseInt(indicator.dataset['slideTo'] || '0');
        if (indicatorSlide === slideNumber) {
            indicator.classList.add('hero-indicator-active');
        } else {
            indicator.classList.remove('hero-indicator-active');
        }
    });
}

// ========================================
// AUTOPLAY CONTROLS
// ========================================

/**
 * Start autoplay
 */
function startAutoplay(): void {
    autoplayTimer = window.setInterval(() => {
        nextSlide();
    }, SLIDE_INTERVAL);
}

/**
 * Pause autoplay
 */
function pauseAutoplay(): void {
    if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
    }
}

/**
 * Resume autoplay
 */
function resumeAutoplay(): void {
    if (!autoplayTimer) {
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
 * Keyboard navigation
 */
function handleKeyboardNav(e: KeyboardEvent): void {
    // Only work if hero is in viewport
    if (!slider) return;
    
    const rect = slider.getBoundingClientRect();
    const isInViewport = rect.top < window.innerHeight && rect.bottom > 0;
    
    if (!isInViewport) return;
    
    if (e.key === 'ArrowLeft') {
        previousSlide();
    } else if (e.key === 'ArrowRight') {
        nextSlide();
    }
}

/**
 * Preload images for smoother transitions
 */
function preloadImages(): void {
    slides.forEach(slide => {
        const img = slide.querySelector<HTMLImageElement>('img');
        if (img && img.dataset['src']) {
            const preloadImg = new Image();
            preloadImg.src = img.dataset['src'];
        }
    });
}

/**
 * Pause autoplay when page is not visible
 */
function handleVisibilityChange(): void {
    if (document.hidden) {
        pauseAutoplay();
    } else {
        resumeAutoplay();
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize hero banner
 */
function initHeroBanner(): void {
    slider = document.querySelector<HTMLElement>('.hero-slider');
    if (!slider) return;
    
    slides = slider.querySelectorAll<HTMLElement>('.hero-slide');
    indicators = document.querySelectorAll<HTMLElement>('.hero-indicator');
    prevBtn = document.querySelector<HTMLElement>('.hero-prev');
    nextBtn = document.querySelector<HTMLElement>('.hero-next');
    
    totalSlides = slides.length;
    
    // Setup event listeners
    if (prevBtn) {
        prevBtn.addEventListener('click', previousSlide);
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    // Indicator click handlers
    indicators.forEach(indicator => {
        indicator.addEventListener('click', function() {
            const slideTo = parseInt(this.dataset['slideTo'] || '0');
            goToSlide(slideTo);
        });
    });
    
    // Pause autoplay on hover
    if (slider) {
        slider.addEventListener('mouseenter', pauseAutoplay);
        slider.addEventListener('mouseleave', resumeAutoplay);
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNav);
    
    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Start autoplay
    startAutoplay();
    
    // Preload images
    preloadImages();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        pauseAutoplay();
        document.removeEventListener('keydown', handleKeyboardNav);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroBanner);
} else {
    initHeroBanner();
}

// Export for module usage
export { initHeroBanner };
