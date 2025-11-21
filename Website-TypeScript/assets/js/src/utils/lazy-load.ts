/**
 * Lazy Load Image Handler
 * Adds 'loaded' class to images with loading="lazy" when they finish loading
 * Works with CSS opacity transition in mobile-optimization.css
 */

/**
 * Initialize lazy loading for images
 */
function initLazyLoad(): void {
    // Get all images with loading="lazy"
    const lazyImages = document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]');
    
    lazyImages.forEach(img => {
        // If image already loaded (from cache)
        if (img.complete) {
            img.classList.add('loaded');
        } else {
            // Add loaded class when image loads
            img.addEventListener('load', function() {
                this.classList.add('loaded');
            });
            
            // Handle error case
            img.addEventListener('error', function() {
                this.classList.add('loaded'); // Still show even if error
            });
        }
    });
}

/**
 * Observe for dynamically added images
 */
function observeDynamicImages(): void {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                // Check if added node is an image
                if (node instanceof HTMLImageElement && node.getAttribute('loading') === 'lazy') {
                    if (node.complete) {
                        node.classList.add('loaded');
                    } else {
                        node.addEventListener('load', function() {
                            this.classList.add('loaded');
                        });
                        node.addEventListener('error', function() {
                            this.classList.add('loaded');
                        });
                    }
                }
                
                // Check if added node contains lazy images
                if (node instanceof HTMLElement) {
                    const lazyImages = node.querySelectorAll<HTMLImageElement>('img[loading="lazy"]');
                    lazyImages.forEach(img => {
                        if (img.complete) {
                            img.classList.add('loaded');
                        } else {
                            img.addEventListener('load', function() {
                                this.classList.add('loaded');
                            });
                            img.addEventListener('error', function() {
                                this.classList.add('loaded');
                            });
                        }
                    });
                }
            });
        });
    });
    
    // Observe document body for changes
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Auto-initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initLazyLoad();
        observeDynamicImages();
    });
} else {
    initLazyLoad();
    observeDynamicImages();
}

// Export for manual initialization if needed
export { initLazyLoad, observeDynamicImages };
