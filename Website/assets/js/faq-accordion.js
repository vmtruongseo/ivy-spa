/**
 * FAQ Accordion
 * Expand/Collapse functionality
 */

(function() {
    'use strict';
    
    // DOM Elements
    let faqItems;
    
    /**
     * Initialize FAQ Accordion
     */
    function initFaqAccordion() {
        faqItems = document.querySelectorAll('.faq-item');
        
        if (!faqItems || faqItems.length === 0) {
            console.log('[FAQ Accordion] No FAQ items found yet, will retry...');
            return;
        }
        
        console.log(`[FAQ Accordion] Initializing ${faqItems.length} FAQ items`);
        
        // Attach click handlers to all questions
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => toggleFaq(item));
            }
        });
        
        // Set initial state for active items
        faqItems.forEach(item => {
            if (item.classList.contains('faq-item-active')) {
                const answer = item.querySelector('.faq-answer');
                if (answer) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            }
        });
        
        console.log('[FAQ Accordion] ✅ Initialized successfully');
    }
    
    /**
     * Toggle FAQ item
     */
    function toggleFaq(item) {
        const isActive = item.classList.contains('faq-item-active');
        const answer = item.querySelector('.faq-answer');
        
        if (!answer) return;
        
        if (isActive) {
            // Close this item
            closeFaq(item);
        } else {
            // Close all other items first (accordion behavior)
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    closeFaq(otherItem);
                }
            });
            
            // Open this item
            openFaq(item);
        }
    }
    
    /**
     * Open FAQ item
     */
    function openFaq(item) {
        const answer = item.querySelector('.faq-answer');
        
        if (!answer) return;
        
        item.classList.add('faq-item-active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        
        // Scroll into view if needed (with offset for header)
        setTimeout(() => {
            const rect = item.getBoundingClientRect();
            const headerHeight = 80; // Adjust based on your header height
            
            if (rect.top < headerHeight) {
                window.scrollBy({
                    top: rect.top - headerHeight - 20,
                    behavior: 'smooth'
                });
            }
        }, 300);
    }
    
    /**
     * Close FAQ item
     */
    function closeFaq(item) {
        const answer = item.querySelector('.faq-answer');
        
        if (!answer) return;
        
        item.classList.remove('faq-item-active');
        answer.style.maxHeight = '0';
    }
    
    /**
     * Handle window resize (recalculate heights)
     */
    function handleResize() {
        faqItems.forEach(item => {
            if (item.classList.contains('faq-item-active')) {
                const answer = item.querySelector('.faq-answer');
                
                if (answer) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            }
        });
    }
    
    // Debounce resize handler
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(handleResize, 250);
    });
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            // Try immediately
            initFaqAccordion();
            
            // Retry after delay if items not found
            if (!faqItems || faqItems.length === 0) {
                setTimeout(initFaqAccordion, 500);
                setTimeout(initFaqAccordion, 1000);
            }
        });
    } else {
        initFaqAccordion();
        
        // Retry if not found
        if (!faqItems || faqItems.length === 0) {
            setTimeout(initFaqAccordion, 500);
            setTimeout(initFaqAccordion, 1000);
        }
    }
    
    // Also listen for custom event from FAQ page
    window.addEventListener('faqComponentsLoaded', () => {
        console.log('[FAQ Accordion] Components loaded event received');
        setTimeout(initFaqAccordion, 100);
    });
    
    // Make init function available globally for manual trigger
    window.initFaqAccordion = initFaqAccordion;
    
})();
