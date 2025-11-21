/**
 * Hero Banner Slider
 * Auto-rotating 3 slides with manual controls
 * Interval: 5 seconds
 */

(function() {
    'use strict';
    
    // Configuration
    const SLIDE_INTERVAL = 5000; // 5 seconds
    const TRANSITION_DURATION = 1000; // 1 second
    
    // State
    let currentSlide = 1;
    let totalSlides = 3;
    let isTransitioning = false;
    let autoplayTimer = null;
    
    // DOM Elements
    let slider;
    let slides;
    let indicators;
    let prevBtn;
    let nextBtn;
    
    /**
     * Initialize hero banner
     */
    function initHeroBanner() {
        slider = document.querySelector('.hero-slider');
        if (!slider) return;
        
        slides = slider.querySelectorAll('.hero-slide');
        indicators = document.querySelectorAll('.hero-indicator');
        prevBtn = document.querySelector('.hero-prev');
        nextBtn = document.querySelector('.hero-next');
        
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
                const slideTo = parseInt(this.dataset.slideTo);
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
        
        // Start autoplay
        startAutoplay();
        
        // Preload images
        preloadImages();
    }
    
    /**
     * Go to specific slide
     */
    function goToSlide(slideNumber) {
        if (isTransitioning || slideNumber === currentSlide) return;
        
        isTransitioning = true;
        
        // Remove active class from current slide
        slides.forEach(slide => {
            slide.classList.remove('hero-slide-active');
        });
        
        // Add active class to target slide
        const targetSlide = slider.querySelector(`[data-slide="${slideNumber}"]`);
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
    function nextSlide() {
        const next = currentSlide >= totalSlides ? 1 : currentSlide + 1;
        goToSlide(next);
    }
    
    /**
     * Previous slide
     */
    function previousSlide() {
        const prev = currentSlide <= 1 ? totalSlides : currentSlide - 1;
        goToSlide(prev);
    }
    
    /**
     * Update indicator active state
     */
    function updateIndicators(slideNumber) {
        indicators.forEach(indicator => {
            const indicatorSlide = parseInt(indicator.dataset.slideTo);
            if (indicatorSlide === slideNumber) {
                indicator.classList.add('hero-indicator-active');
            } else {
                indicator.classList.remove('hero-indicator-active');
            }
        });
    }
    
    /**
     * Start autoplay
     */
    function startAutoplay() {
        autoplayTimer = setInterval(() => {
            nextSlide();
        }, SLIDE_INTERVAL);
    }
    
    /**
     * Pause autoplay
     */
    function pauseAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }
    
    /**
     * Resume autoplay
     */
    function resumeAutoplay() {
        if (!autoplayTimer) {
            startAutoplay();
        }
    }
    
    /**
     * Reset autoplay timer
     */
    function resetAutoplay() {
        pauseAutoplay();
        resumeAutoplay();
    }
    
    /**
     * Keyboard navigation
     */
    function handleKeyboardNav(e) {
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
    function preloadImages() {
        slides.forEach(slide => {
            const img = slide.querySelector('img');
            if (img && img.dataset.src) {
                const preloadImg = new Image();
                preloadImg.src = img.dataset.src;
            }
        });
    }
    
    /**
     * Pause autoplay when page is not visible
     */
    function handleVisibilityChange() {
        if (document.hidden) {
            pauseAutoplay();
        } else {
            resumeAutoplay();
        }
    }
    
    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeroBanner);
    } else {
        initHeroBanner();
    }
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        pauseAutoplay();
        document.removeEventListener('keydown', handleKeyboardNav);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    });
    
})();
