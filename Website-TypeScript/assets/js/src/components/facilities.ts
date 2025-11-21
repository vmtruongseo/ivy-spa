/**
 * Facilities Component
 * Location tab switching and gallery interactions
 * 
 * @module components/facilities
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize facilities component
 */
function initFacilities(): void {
    // Location tab switching
    const locationTabs = document.querySelectorAll<HTMLElement>('.location-tab');
    const locationContents = document.querySelectorAll<HTMLElement>('.location-content');
    
    locationTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetLocation = this.getAttribute('data-location');
            if (!targetLocation) return;
            
            // Remove active class from all tabs and contents
            locationTabs.forEach(t => t.classList.remove('active'));
            locationContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            const targetContent = document.getElementById(targetLocation);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
    
    // Optional: Image lightbox for gallery items (can be expanded later)
    const galleryItems = document.querySelectorAll<HTMLElement>('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            // Placeholder for future lightbox functionality
            console.log('Gallery item clicked - lightbox feature to be implemented');
        });
    });
}

// Initialize IIFE-style
initFacilities();

// Export for module usage
export { initFacilities };
