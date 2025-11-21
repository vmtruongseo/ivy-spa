/**
 * Social Proof Component
 * Reviews carousel functionality
 */

(function() {
    'use strict';
    
    // DOM Elements
    let carouselTrack;
    let prevBtn;
    let nextBtn;
    let indicators;
    let reviewCards;
    
    // State
    let currentIndex = 0;
    let cardsPerView = 2; // Desktop: show 2 cards
    let totalSlides = 0;
    
    /**
     * Initialize social proof carousel
     */
    function initSocialProof() {
        carouselTrack = document.querySelector('.reviews-track');
        prevBtn = document.querySelector('.carousel-prev');
        nextBtn = document.querySelector('.carousel-next');
        const indicatorsContainer = document.querySelector('.carousel-indicators');
        const btnLoadMore = document.querySelector('.btn-load-more');
        
        if (!carouselTrack) return;
        
        reviewCards = carouselTrack.querySelectorAll('.review-card');
        
        // Calculate slides
        updateCardsPerView();
        totalSlides = Math.ceil(reviewCards.length / cardsPerView);
        
        // Create indicators
        if (indicatorsContainer) {
            for (let i = 0; i < totalSlides; i++) {
                const indicator = document.createElement('div');
                indicator.className = 'carousel-indicator';
                if (i === 0) indicator.classList.add('active');
                indicator.addEventListener('click', () => goToSlide(i));
                indicatorsContainer.appendChild(indicator);
            }
            indicators = indicatorsContainer.querySelectorAll('.carousel-indicator');
        }
        
        // Navigation buttons
        if (prevBtn) {
            prevBtn.addEventListener('click', prevSlide);
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', nextSlide);
        }
        
        // Helpful buttons
        const helpfulBtns = document.querySelectorAll('.review-helpful');
        helpfulBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                toggleHelpful(this);
            });
        });
        
        // Load more button - scroll to reviews.html
        if (btnLoadMore) {
            btnLoadMore.addEventListener('click', function() {
                window.location.href = 'reviews.html';
            });
        }
        
        // Window resize
        window.addEventListener('resize', handleResize);
        
        // Initial update
        updateCarousel();
    }
    
    /**
     * Update cards per view based on screen size
     */
    function updateCardsPerView() {
        if (window.innerWidth <= 1024) {
            cardsPerView = 1;
        } else {
            cardsPerView = 2;
        }
    }
    
    /**
     * Handle window resize
     */
    function handleResize() {
        const oldCardsPerView = cardsPerView;
        updateCardsPerView();
        
        if (oldCardsPerView !== cardsPerView) {
            // Recalculate slides
            totalSlides = Math.ceil(reviewCards.length / cardsPerView);
            
            // Reset to first slide
            currentIndex = 0;
            
            // Rebuild indicators
            const indicatorsContainer = document.querySelector('.carousel-indicators');
            if (indicatorsContainer) {
                indicatorsContainer.innerHTML = '';
                for (let i = 0; i < totalSlides; i++) {
                    const indicator = document.createElement('div');
                    indicator.className = 'carousel-indicator';
                    if (i === 0) indicator.classList.add('active');
                    indicator.addEventListener('click', () => goToSlide(i));
                    indicatorsContainer.appendChild(indicator);
                }
                indicators = indicatorsContainer.querySelectorAll('.carousel-indicator');
            }
            
            updateCarousel();
        }
    }
    
    /**
     * Update carousel position
     */
    function updateCarousel() {
        if (!carouselTrack || !reviewCards.length) return;
        
        const cardWidth = reviewCards[0].offsetWidth;
        const gap = 24; // Gap between cards
        const offset = -(currentIndex * cardsPerView * (cardWidth + gap));
        
        carouselTrack.style.transform = `translateX(${offset}px)`;
        
        // Update indicators
        if (indicators) {
            indicators.forEach((indicator, index) => {
                if (index === currentIndex) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            });
        }
        
        // Update navigation buttons
        if (prevBtn) {
            prevBtn.disabled = currentIndex === 0;
        }
        
        if (nextBtn) {
            nextBtn.disabled = currentIndex >= totalSlides - 1;
        }
    }
    
    /**
     * Go to next slide
     */
    function nextSlide() {
        if (currentIndex < totalSlides - 1) {
            currentIndex++;
            updateCarousel();
        }
    }
    
    /**
     * Go to previous slide
     */
    function prevSlide() {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    }
    
    /**
     * Go to specific slide
     */
    function goToSlide(index) {
        currentIndex = index;
        updateCarousel();
    }
    
    /**
     * Toggle helpful button
     */
    function toggleHelpful(btn) {
        const icon = btn.querySelector('.material-icons');
        const textNode = Array.from(btn.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
        
        if (!icon || !textNode) return;
        
        if (btn.classList.contains('review-helpful-active')) {
            // Remove helpful
            btn.classList.remove('review-helpful-active');
            icon.textContent = 'thumb_up';
            
            // Decrease count (extract number from text)
            const match = textNode.textContent.match(/\((\d+)\)/);
            if (match) {
                const count = parseInt(match[1]) - 1;
                textNode.textContent = ` Hữu ích (${count})`;
            }
        } else {
            // Add helpful
            btn.classList.add('review-helpful-active');
            icon.textContent = 'thumb_up';
            
            // Increase count
            const match = textNode.textContent.match(/\((\d+)\)/);
            if (match) {
                const count = parseInt(match[1]) + 1;
                textNode.textContent = ` Hữu ích (${count})`;
            }
        }
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSocialProof);
    } else {
        initSocialProof();
    }
    
})();
