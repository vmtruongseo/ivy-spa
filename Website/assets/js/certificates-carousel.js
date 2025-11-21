/**
 * Certificates Carousel
 * 3D carousel with drag support
 */

(function() {
    'use strict';
    
    // Configuration
    const AUTOPLAY_INTERVAL = 4000; // 4 seconds
    const ITEMS_PER_VIEW = {
        desktop: 3,
        tablet: 2,
        mobile: 1
    };
    
    // State
    let currentIndex = 0;
    let totalItems = 0;
    let itemsPerView = 3;
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let autoplayTimer = null;
    
    // DOM Elements
    let slider;
    let sliderWrapper;
    let items;
    let prevBtn;
    let nextBtn;
    let dots;
    
    /**
     * Initialize certificates carousel
     */
    function initCertificatesCarousel() {
        sliderWrapper = document.querySelector('.certificates-slider-wrapper');
        slider = document.querySelector('.certificates-slider');
        
        if (!slider) return;
        
        items = slider.querySelectorAll('.certificate-item');
        prevBtn = document.querySelector('.certificate-prev');
        nextBtn = document.querySelector('.certificate-next');
        dots = document.querySelectorAll('.cert-dot');
        
        totalItems = items.length;
        
        // Setup responsive items per view
        updateItemsPerView();
        
        // Setup event listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', previousSlide);
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', nextSlide);
        }
        
        // Dot navigation
        dots.forEach(dot => {
            dot.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                goToSlide(index);
            });
        });
        
        // Mouse/Touch drag events
        slider.addEventListener('mousedown', dragStart);
        slider.addEventListener('touchstart', dragStart);
        slider.addEventListener('mousemove', drag);
        slider.addEventListener('touchmove', drag);
        slider.addEventListener('mouseup', dragEnd);
        slider.addEventListener('touchend', dragEnd);
        slider.addEventListener('mouseleave', dragEnd);
        
        // Prevent context menu on long press
        slider.addEventListener('contextmenu', e => e.preventDefault());
        
        // Pause autoplay on hover
        if (sliderWrapper) {
            sliderWrapper.addEventListener('mouseenter', pauseAutoplay);
            sliderWrapper.addEventListener('mouseleave', resumeAutoplay);
        }
        
        // Window resize
        window.addEventListener('resize', handleResize);
        
        // Start autoplay
        startAutoplay();
    }
    
    /**
     * Update items per view based on viewport
     */
    function updateItemsPerView() {
        const width = window.innerWidth;
        
        if (width >= 1024) {
            itemsPerView = ITEMS_PER_VIEW.desktop;
        } else if (width >= 768) {
            itemsPerView = ITEMS_PER_VIEW.tablet;
        } else {
            itemsPerView = ITEMS_PER_VIEW.mobile;
        }
        
        updateSliderPosition();
    }
    
    /**
     * Go to specific slide
     */
    function goToSlide(index) {
        // Prevent going beyond bounds
        const maxIndex = Math.max(0, totalItems - itemsPerView);
        currentIndex = Math.max(0, Math.min(index, maxIndex));
        
        updateSliderPosition();
        updateDots();
        resetAutoplay();
    }
    
    /**
     * Next slide
     */
    function nextSlide() {
        const maxIndex = Math.max(0, totalItems - itemsPerView);
        
        if (currentIndex >= maxIndex) {
            goToSlide(0); // Loop back to start
        } else {
            goToSlide(currentIndex + 1);
        }
    }
    
    /**
     * Previous slide
     */
    function previousSlide() {
        if (currentIndex <= 0) {
            const maxIndex = Math.max(0, totalItems - itemsPerView);
            goToSlide(maxIndex); // Loop to end
        } else {
            goToSlide(currentIndex - 1);
        }
    }
    
    /**
     * Update slider position
     */
    function updateSliderPosition() {
        if (!slider || !items[0]) return;
        
        const itemWidth = items[0].offsetWidth;
        const gap = 24; // Match CSS gap
        const translateX = -(currentIndex * (itemWidth + gap));
        
        slider.style.transform = `translateX(${translateX}px)`;
        prevTranslate = translateX;
        currentTranslate = translateX;
    }
    
    /**
     * Update dot indicators
     */
    function updateDots() {
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('cert-dot-active');
            } else {
                dot.classList.remove('cert-dot-active');
            }
        });
    }
    
    /**
     * Drag start
     */
    function dragStart(e) {
        isDragging = true;
        startPos = getPositionX(e);
        slider.style.transition = 'none';
        slider.style.cursor = 'grabbing';
    }
    
    /**
     * Dragging
     */
    function drag(e) {
        if (!isDragging) return;
        
        const currentPosition = getPositionX(e);
        const diff = currentPosition - startPos;
        
        currentTranslate = prevTranslate + diff;
        slider.style.transform = `translateX(${currentTranslate}px)`;
    }
    
    /**
     * Drag end
     */
    function dragEnd() {
        if (!isDragging) return;
        
        isDragging = false;
        slider.style.transition = '';
        slider.style.cursor = 'grab';
        
        const movedBy = currentTranslate - prevTranslate;
        
        // If moved enough, change slide
        if (movedBy < -50) {
            nextSlide();
        } else if (movedBy > 50) {
            previousSlide();
        } else {
            updateSliderPosition();
        }
    }
    
    /**
     * Get position from mouse/touch event
     */
    function getPositionX(e) {
        return e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
    }
    
    /**
     * Start autoplay
     */
    function startAutoplay() {
        autoplayTimer = setInterval(() => {
            nextSlide();
        }, AUTOPLAY_INTERVAL);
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
     * Handle window resize
     */
    function handleResize() {
        updateItemsPerView();
        updateDots();
    }
    
    // Debounce resize
    let resizeTimer;
    const debouncedResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(handleResize, 250);
    };
    
    window.addEventListener('resize', debouncedResize);
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCertificatesCarousel);
    } else {
        initCertificatesCarousel();
    }
    
    // Cleanup
    window.addEventListener('beforeunload', () => {
        pauseAutoplay();
    });
    
})();
