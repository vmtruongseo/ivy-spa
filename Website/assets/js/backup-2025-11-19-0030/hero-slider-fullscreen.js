/**
 * IVY SPA - Hero Slider Fullscreen
 * Auto-rotating slider with navigation controls
 */

(function initHeroSliderFullscreen() {
    'use strict';
    
    console.log('[Hero Slider] Initializing...');
    
    // Configuration
    const CONFIG = {
        autoplayDelay: 5000,
        transitionDuration: 800,
        swipeThreshold: 50,
        retryDelay: 100,
        maxRetries: 50
    };
    
    let retryCount = 0;
    
    function checkAndInit() {
        //console.log('[Hero Slider] Checking elements... (attempt ${retryCount + 1})`);
        
        // Get elements
        const slider = document.querySelector('.hero-slider-fullscreen');
        const slides = document.querySelectorAll('.hero-slide-fs');
        const dots = document.querySelectorAll('.hero-slider-fs-dot');
        const prevBtn = document.querySelector('.hero-slider-fs-nav.prev');
        const nextBtn = document.querySelector('.hero-slider-fs-nav.next');
        
        // Debug info
/*         console.log('[Hero Slider] Found elements:', {
            slider: !!slider,
            slidesCount: slides.length,
            dotsCount: dots.length,
            prevBtn: !!prevBtn,
            nextBtn: !!nextBtn
        }); */
        
        // Check if elements exist
        if (!slider || slides.length === 0 || dots.length === 0) {
            retryCount++;
            if (retryCount < CONFIG.maxRetries) {
                //console.log('[Hero Slider] Elements not ready, retrying in ${CONFIG.retryDelay}ms...`);
                setTimeout(checkAndInit, CONFIG.retryDelay);
                return;
            } else {
                console.error('[Hero Slider] Failed to initialize after max retries');
                return;
            }
        }
        
        //console.log('[Hero Slider] Elements ready, initializing slider...');
        
        // Slider state
        let currentSlide = 1;
        const totalSlides = slides.length;
        let autoplayInterval = null;
        let isTransitioning = false;
        
        //console.log('[Hero Slider] Total slides: ${totalSlides}`);
        
        // Go to specific slide
        function goToSlide(slideNumber) {
            if (isTransitioning) return;
            
            //console.log('[Hero Slider] Switching to slide ${slideNumber}`);
            isTransitioning = true;
            
            // Remove active from all
            slides.forEach((slide, index) => {
                slide.classList.remove('active');
                //console.log('[Hero Slider] Removed active from slide ${index + 1}`);
            });
            
            dots.forEach((dot, index) => {
                dot.classList.remove('active');
            });
            
            // Add active to target
            const targetSlide = document.querySelector(`.hero-slide-fs[data-slide="${slideNumber}"]`);
            const targetDot = document.querySelector(`.hero-slider-fs-dot[data-slide-to="${slideNumber}"]`);
            
            if (targetSlide) {
                targetSlide.classList.add('active');
                //console.log('[Hero Slider] Added active to slide ${slideNumber}`);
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
        
        // Next slide
        function nextSlide() {
            const next = currentSlide >= totalSlides ? 1 : currentSlide + 1;
            //console.log('[Hero Slider] Next slide: ${currentSlide} → ${next}`);
            goToSlide(next);
        }
        
        // Previous slide
        function prevSlide() {
            const prev = currentSlide <= 1 ? totalSlides : currentSlide - 1;
            //console.log('[Hero Slider] Previous slide: ${currentSlide} → ${prev}`);
            goToSlide(prev);
        }
        
        // Start autoplay
        function startAutoplay() {
            if (autoplayInterval) return;
            //console.log('[Hero Slider] Starting autoplay (${CONFIG.autoplayDelay}ms interval)`);
            autoplayInterval = setInterval(nextSlide, CONFIG.autoplayDelay);
        }
        
        // Stop autoplay
        function stopAutoplay() {
            if (!autoplayInterval) return;
            //console.log('[Hero Slider] Stopping autoplay');
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
        
        // Reset autoplay (stop then start)
        function resetAutoplay() {
            stopAutoplay();
            startAutoplay();
        }
        
        // Event: Previous button
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                //console.log('[Hero Slider] Prev button clicked');
                prevSlide();
                resetAutoplay();
            });
            //console.log('[Hero Slider] Prev button listener added');
        }
        
        // Event: Next button
        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                //console.log('[Hero Slider] Next button clicked');
                nextSlide();
                resetAutoplay();
            });
            //console.log('[Hero Slider] Next button listener added');
        }
        
        // Event: Dot navigation
        dots.forEach((dot, index) => {
            dot.addEventListener('click', (e) => {
                e.preventDefault();
                const slideNumber = parseInt(dot.getAttribute('data-slide-to'));
                //console.log('[Hero Slider] Dot ${index + 1} clicked, going to slide ${slideNumber}`);
                goToSlide(slideNumber);
                resetAutoplay();
            });
        });
        //console.log('[Hero Slider] ${dots.length} dot listeners added`);
        
        // Touch swipe support
        let touchStartX = 0;
        let touchEndX = 0;
        
        slider.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        slider.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
        
        function handleSwipe() {
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) < CONFIG.swipeThreshold) return;
            
            if (diff > 0) {
                // Swipe left - next
                //console.log('[Hero Slider] Swiped left');
                nextSlide();
            } else {
                // Swipe right - prev
                //console.log('[Hero Slider] Swiped right');
                prevSlide();
            }
            resetAutoplay();
        }
        
        //console.log('[Hero Slider] Touch swipe listeners added');
        
        // Pause on hover (desktop only)
        if (window.matchMedia('(min-width: 1024px)').matches) {
            slider.addEventListener('mouseenter', () => {
                //console.log('[Hero Slider] Mouse entered, pausing autoplay');
                stopAutoplay();
            });
            
            slider.addEventListener('mouseleave', () => {
                //console.log('[Hero Slider] Mouse left, resuming autoplay');
                startAutoplay();
            });
            
            //console.log('[Hero Slider] Hover pause listeners added');
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                //console.log('[Hero Slider] Left arrow key pressed');
                prevSlide();
                resetAutoplay();
            } else if (e.key === 'ArrowRight') {
                //console.log('[Hero Slider] Right arrow key pressed');
                nextSlide();
                resetAutoplay();
            }
        });
        //console.log('[Hero Slider] Keyboard navigation added');
        
        // Start autoplay
        startAutoplay();
        
        //console.log('[Hero Slider] ✓ Initialization complete!');
        //console.log('[Hero Slider] Current slide: ${currentSlide}/${totalSlides}`);
    }
    
    // Start initialization
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkAndInit);
        //console.log('[Hero Slider] Waiting for DOMContentLoaded...');
    } else {
        checkAndInit();
    }
})();
