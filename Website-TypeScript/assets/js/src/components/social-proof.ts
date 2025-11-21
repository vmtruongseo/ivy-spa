/**
 * Social Proof Component
 * Reviews carousel functionality with responsive design
 * 
 * @module components/social-proof
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// STATE
// ========================================

let carouselTrack: HTMLElement | null;
let prevBtn: HTMLButtonElement | null;
let nextBtn: HTMLButtonElement | null;
let indicators: NodeListOf<HTMLElement> | null;
let reviewCards: NodeListOf<HTMLElement>;

let currentIndex = 0;
let cardsPerView = 2; // Desktop: show 2 cards
let totalSlides = 0;

// ========================================
// CAROUSEL CONTROLS
// ========================================

/**
 * Update carousel position and indicators
 */
function updateCarousel(): void {
    if (!carouselTrack || !reviewCards.length) return;
    
    const cardWidth = (reviewCards[0] as HTMLElement).offsetWidth;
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
function nextSlide(): void {
    if (currentIndex < totalSlides - 1) {
        currentIndex++;
        updateCarousel();
    }
}

/**
 * Go to previous slide
 */
function prevSlide(): void {
    if (currentIndex > 0) {
        currentIndex--;
        updateCarousel();
    }
}

/**
 * Go to specific slide
 */
function goToSlide(index: number): void {
    currentIndex = index;
    updateCarousel();
}

// ========================================
// RESPONSIVE HANDLING
// ========================================

/**
 * Update cards per view based on screen size
 */
function updateCardsPerView(): void {
    if (window.innerWidth <= 1024) {
        cardsPerView = 1;
    } else {
        cardsPerView = 2;
    }
}

/**
 * Handle window resize
 */
function handleResize(): void {
    const oldCardsPerView = cardsPerView;
    updateCardsPerView();
    
    if (oldCardsPerView !== cardsPerView) {
        // Recalculate slides
        totalSlides = Math.ceil(reviewCards.length / cardsPerView);
        
        // Reset to first slide
        currentIndex = 0;
        
        // Rebuild indicators
        const indicatorsContainer = document.querySelector<HTMLElement>('.carousel-indicators');
        if (indicatorsContainer) {
            indicatorsContainer.innerHTML = '';
            for (let i = 0; i < totalSlides; i++) {
                const indicator = document.createElement('div');
                indicator.className = 'carousel-indicator';
                if (i === 0) indicator.classList.add('active');
                indicator.addEventListener('click', () => goToSlide(i));
                indicatorsContainer.appendChild(indicator);
            }
            indicators = indicatorsContainer.querySelectorAll<HTMLElement>('.carousel-indicator');
        }
        
        updateCarousel();
    }
}

// ========================================
// HELPFUL BUTTON TOGGLE
// ========================================

/**
 * Toggle helpful button state
 */
function toggleHelpful(btn: HTMLElement): void {
    const icon = btn.querySelector<HTMLElement>('.material-icons');
    const textNode = Array.from(btn.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
    
    if (!icon || !textNode) return;
    
    if (btn.classList.contains('review-helpful-active')) {
        // Remove helpful
        btn.classList.remove('review-helpful-active');
        icon.textContent = 'thumb_up';
        
        // Decrease count (extract number from text)
        const text = textNode.textContent;
        if (text) {
            const match = text.match(/\((\d+)\)/);
            if (match && match[1]) {
                const count = parseInt(match[1]) - 1;
                textNode.textContent = ` Hữu ích (${count})`;
            }
        }
    } else {
        // Add helpful
        btn.classList.add('review-helpful-active');
        icon.textContent = 'thumb_up';
        
        // Increase count
        const text = textNode.textContent;
        if (text) {
            const match = text.match(/\((\d+)\)/);
            if (match && match[1]) {
                const count = parseInt(match[1]) + 1;
                textNode.textContent = ` Hữu ích (${count})`;
            }
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize social proof carousel
 */
function initSocialProof(): void {
    carouselTrack = document.querySelector<HTMLElement>('.reviews-track');
    prevBtn = document.querySelector<HTMLButtonElement>('.carousel-prev');
    nextBtn = document.querySelector<HTMLButtonElement>('.carousel-next');
    const indicatorsContainer = document.querySelector<HTMLElement>('.carousel-indicators');
    const btnLoadMore = document.querySelector<HTMLButtonElement>('.btn-load-more');
    
    if (!carouselTrack) return;
    
    reviewCards = carouselTrack.querySelectorAll<HTMLElement>('.review-card');
    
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
        indicators = indicatorsContainer.querySelectorAll<HTMLElement>('.carousel-indicator');
    }
    
    // Navigation buttons
    if (prevBtn) {
        prevBtn.addEventListener('click', prevSlide);
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    // Helpful buttons
    const helpfulBtns = document.querySelectorAll<HTMLElement>('.review-helpful');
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

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSocialProof);
} else {
    initSocialProof();
}

// Export for module usage
export { initSocialProof };
