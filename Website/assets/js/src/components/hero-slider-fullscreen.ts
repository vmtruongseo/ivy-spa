/**
 * IVY SPA - Hero Slider Fullscreen
 * Auto-rotating slider with navigation controls, touch gestures, and keyboard support
 * 
 * @module components/hero-slider-fullscreen
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// CONFIGURATION
// ========================================

const CONFIG = {
    autoplayDelay: 5000,
    transitionDuration: 800,
    swipeThreshold: 50,
    retryDelay: 100,
    maxRetries: 50
} as const;

// ========================================
// STATE
// ========================================

let retryCount = 0;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Check for required DOM elements and initialize slider
 */
function checkAndInit(): void {
    // Get elements
    const slider = document.querySelector<HTMLElement>('.hero-slider-fullscreen');
    const slides = document.querySelectorAll<HTMLElement>('.hero-slide-fs');
    const dots = document.querySelectorAll<HTMLElement>('.hero-slider-fs-dot');
    const prevBtn = document.querySelector<HTMLElement>('.hero-slider-fs-nav.prev');
    const nextBtn = document.querySelector<HTMLElement>('.hero-slider-fs-nav.next');
    
    // Check if elements exist
    if (!slider || slides.length === 0 || dots.length === 0) {
        retryCount++;
        if (retryCount < CONFIG.maxRetries) {
            setTimeout(checkAndInit, CONFIG.retryDelay);
            return;
        } else {
            console.error('[Hero Slider] Failed to initialize after max retries');
            return;
        }
    }
    
    console.log('[Hero Slider] Elements ready, initializing slider...');
    
    // Slider state
    let currentSlide = 1;
    const totalSlides = slides.length;
    let autoplayInterval: number | null = null;
    let isTransitioning = false;
    
    // ========================================
    // CORE FUNCTIONS
    // ========================================
    
    /**
     * Go to specific slide
     */
    function goToSlide(slideNumber: number): void {
        if (isTransitioning) return;
        
        isTransitioning = true;
        
        // Remove active from all
        slides.forEach((slide) => {
            slide.classList.remove('active');
        });
        
        dots.forEach((dot) => {
            dot.classList.remove('active');
        });
        
        // Add active to target
        const targetSlide = document.querySelector<HTMLElement>(`.hero-slide-fs[data-slide="${slideNumber}"]`);
        const targetDot = document.querySelector<HTMLElement>(`.hero-slider-fs-dot[data-slide-to="${slideNumber}"]`);
        
        if (targetSlide) {
            targetSlide.classList.add('active');
        } else {
            console.error(`[Hero Slider] Could not find slide ${slideNumber}`);
        }
        
        if (targetDot) {
            targetDot.classList.add('active');
        }
        
        currentSlide = slideNumber;
        
        // Reset transition lock
        setTimeout(() => {
            isTransitioning = false;
        }, CONFIG.transitionDuration);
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
    function prevSlide(): void {
        const prev = currentSlide <= 1 ? totalSlides : currentSlide - 1;
        goToSlide(prev);
    }
    
    // ========================================
    // AUTOPLAY CONTROLS
    // ========================================
    
    /**
     * Start autoplay
     */
    function startAutoplay(): void {
        if (autoplayInterval) return;
        autoplayInterval = window.setInterval(nextSlide, CONFIG.autoplayDelay);
    }
    
    /**
     * Stop autoplay
     */
    function stopAutoplay(): void {
        if (!autoplayInterval) return;
        clearInterval(autoplayInterval);
        autoplayInterval = null;
    }
    
    /**
     * Reset autoplay (stop then start)
     */
    function resetAutoplay(): void {
        stopAutoplay();
        startAutoplay();
    }
    
    // ========================================
    // EVENT HANDLERS
    // ========================================
    
    /**
     * Previous button click
     */
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            prevSlide();
            resetAutoplay();
        });
    }
    
    /**
     * Next button click
     */
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            nextSlide();
            resetAutoplay();
        });
    }
    
    /**
     * Dot navigation
     */
    dots.forEach((dot) => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            const slideNumber = parseInt(dot.getAttribute('data-slide-to') || '1');
            goToSlide(slideNumber);
            resetAutoplay();
        });
    });
    
    /**
     * Touch swipe support
     */
    let touchStartX = 0;
    let touchEndX = 0;
    
    slider.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0]?.screenX || 0;
    }, { passive: true });
    
    slider.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0]?.screenX || 0;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe(): void {
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) < CONFIG.swipeThreshold) return;
        
        if (diff > 0) {
            // Swipe left - next
            nextSlide();
        } else {
            // Swipe right - prev
            prevSlide();
        }
        resetAutoplay();
    }
    
    /**
     * Pause on hover (desktop only)
     */
    if (window.matchMedia('(min-width: 1024px)').matches) {
        slider.addEventListener('mouseenter', () => {
            stopAutoplay();
        });
        
        slider.addEventListener('mouseleave', () => {
            startAutoplay();
        });
    }
    
    /**
     * Keyboard navigation
     */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoplay();
        } else if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoplay();
        }
    });
    
    // ========================================
    // START
    // ========================================
    
    // Start autoplay
    startAutoplay();
    
    console.log('[Hero Slider] ✓ Initialization complete!');
    console.log(`[Hero Slider] Current slide: ${currentSlide}/${totalSlides}`);
}

// ========================================
// AUTO-INIT
// ========================================

/**
 * Initialize on DOM ready
 */
function initHeroSliderFullscreen(): void {
    console.log('[Hero Slider] Initializing...');
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkAndInit);
    } else {
        checkAndInit();
    }
}

// Auto-run
initHeroSliderFullscreen();

// Export for module usage
export { initHeroSliderFullscreen };
