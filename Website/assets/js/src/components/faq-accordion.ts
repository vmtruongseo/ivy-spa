/**
 * FAQ Accordion Component (TypeScript)
 * Expand/Collapse functionality for FAQ items
 * IVY Beauty & Spa
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

// ========================================
// TYPES
// ========================================

interface AccordionElements {
  faqItems: NodeListOf<Element>;
}

// ========================================
// STATE
// ========================================

const elements: AccordionElements = {
  faqItems: document.querySelectorAll('.faq-item')
};

let resizeTimer: number | undefined;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize FAQ Accordion
 */
function initFaqAccordion(): void {
  elements.faqItems = document.querySelectorAll('.faq-item');
  
  if (!elements.faqItems || elements.faqItems.length === 0) {
    console.log('[FAQ Accordion] No FAQ items found yet, will retry...');
    return;
  }
  
  console.log(`[FAQ Accordion] Initializing ${elements.faqItems.length} FAQ items`);
  
  // Attach click handlers to all questions
  elements.faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', () => toggleFaq(item as HTMLElement));
    }
  });
  
  // Set initial state for active items
  elements.faqItems.forEach(item => {
    if (item.classList.contains('faq-item-active')) {
      const answer = item.querySelector('.faq-answer') as HTMLElement | null;
      if (answer) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    }
  });
  
  console.log('[FAQ Accordion] ✅ Initialized successfully');
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

/**
 * Search FAQ items by query
 */
function searchFAQ(query: string): void {
  const searchQuery = query.toLowerCase().trim();
  
  if (!searchQuery) {
    // Show all items if search is empty
    elements.faqItems.forEach(item => {
      (item as HTMLElement).style.display = '';
    });
    return;
  }
  
  elements.faqItems.forEach(item => {
    const question = item.querySelector('.faq-question')?.textContent?.toLowerCase() || '';
    const answer = item.querySelector('.faq-answer')?.textContent?.toLowerCase() || '';
    
    // Check if query matches question or answer
    const matches = question.includes(searchQuery) || answer.includes(searchQuery);
    
    if (matches) {
      (item as HTMLElement).style.display = '';
      // Auto-expand matching items
      openFaq(item as HTMLElement);
    } else {
      (item as HTMLElement).style.display = 'none';
    }
  });
}

/**
 * Handle FAQ search form submission
 */
function handleFAQSearch(event: Event): void {
  event.preventDefault();
  
  const input = document.getElementById('faqSearchInput') as HTMLInputElement | null;
  if (!input) return;
  
  const query = input.value;
  searchFAQ(query);
}

// ========================================
// ACCORDION FUNCTIONALITY
// ========================================

/**
 * Toggle FAQ item
 */
function toggleFaq(item: HTMLElement): void {
  const isActive = item.classList.contains('faq-item-active');
  const answer = item.querySelector('.faq-answer') as HTMLElement | null;
  
  if (!answer) return;
  
  if (isActive) {
    // Close this item
    closeFaq(item);
  } else {
    // Close all other items first (accordion behavior)
    elements.faqItems.forEach(otherItem => {
      if (otherItem !== item) {
        closeFaq(otherItem as HTMLElement);
      }
    });
    
    // Open this item
    openFaq(item);
  }
}

/**
 * Open FAQ item
 */
function openFaq(item: HTMLElement): void {
  const answer = item.querySelector('.faq-answer') as HTMLElement | null;
  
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
function closeFaq(item: HTMLElement): void {
  const answer = item.querySelector('.faq-answer') as HTMLElement | null;
  
  if (!answer) return;
  
  item.classList.remove('faq-item-active');
  answer.style.maxHeight = '0';
}

// ========================================
// RESIZE HANDLING
// ========================================

/**
 * Handle window resize (recalculate heights)
 */
function handleResize(): void {
  elements.faqItems.forEach(item => {
    if (item.classList.contains('faq-item-active')) {
      const answer = item.querySelector('.faq-answer') as HTMLElement | null;
      
      if (answer) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    }
  });
}

/**
 * Debounced resize handler
 */
function debouncedResize(): void {
  if (resizeTimer !== undefined) {
    clearTimeout(resizeTimer);
  }
  resizeTimer = window.setTimeout(handleResize, 250);
}

// ========================================
// EVENT LISTENERS
// ========================================

window.addEventListener('resize', debouncedResize);

// Also listen for custom event from FAQ page
window.addEventListener('faqComponentsLoaded', () => {
  console.log('[FAQ Accordion] Components loaded event received');
  setTimeout(initFaqAccordion, 100);
});

// ========================================
// AUTO-INITIALIZATION
// ========================================

/**
 * Initialize when DOM is ready
 */
function init(): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      // Try immediately
      initFaqAccordion();
      
      // Initialize search input listener
      initSearchListener();
      
      // Retry after delay if items not found
      if (!elements.faqItems || elements.faqItems.length === 0) {
        setTimeout(initFaqAccordion, 500);
        setTimeout(initFaqAccordion, 1000);
      }
    });
  } else {
    initFaqAccordion();
    initSearchListener();
    
    // Retry if not found
    if (!elements.faqItems || elements.faqItems.length === 0) {
      setTimeout(initFaqAccordion, 500);
      setTimeout(initFaqAccordion, 1000);
    }
  }
}

/**
 * Initialize search input listener
 */
function initSearchListener(): void {
  const searchInput = document.getElementById('faqSearchInput') as HTMLInputElement | null;
  if (searchInput) {
    // Real-time search as user types
    searchInput.addEventListener('input', (e) => {
      const query = (e.target as HTMLInputElement).value;
      searchFAQ(query);
    });
    console.log('[FAQ Accordion] ✅ Search listener initialized');
  }
}

init();

// ========================================
// WINDOW GLOBALS
// ========================================

window.initFaqAccordion = initFaqAccordion;
window.handleFAQSearch = handleFAQSearch;
window.searchFAQ = searchFAQ;

// ========================================
// EXPORTS
// ========================================

export {
  initFaqAccordion,
  toggleFaq,
  openFaq,
  closeFaq,
  searchFAQ,
  handleFAQSearch
};
