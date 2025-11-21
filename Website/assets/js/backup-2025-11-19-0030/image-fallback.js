/**
 * Image Fallback Utility
 * Provides fallback mechanism for service and category images
 */

(function() {
    'use strict';
    
    /**
     * Default placeholder images
     */
    const DEFAULT_IMAGES = {
        service: '/assets/images/placeholder-service.svg',
        category: '/assets/images/placeholder-category.svg',
        hero: '/assets/images/placeholder-hero.svg',
        avatar: '/assets/images/placeholder-avatar.svg',
        treatment: '/assets/images/placeholder-treatment.svg',
        journey: '/assets/images/placeholder-journey.svg'
    };
    
    /**
     * Category-specific placeholder images based on icon
     */
    const CATEGORY_PLACEHOLDERS = {
        'spa': 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop&q=80',
        'medical_services': 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&fit=crop&q=80',
        'healing': 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&h=600&fit=crop&q=80',
        'face_retouching_natural': 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&fit=crop&q=80',
        'self_improvement': 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop&q=80',
        'accessibility_new': 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80',
        'hot_tub': 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop&q=80',
        'brush': 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=600&fit=crop&q=80',
        'visibility': 'https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=800&h=600&fit=crop&q=80',
        'card_giftcard': 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80',
        'soap': 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=600&fit=crop&q=80',
        'flash_on': 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=600&fit=crop&q=80'
    };
    
    /**
     * Get service image with fallback chain
     * Priority: service.image → category.image → icon-based placeholder → default
     * 
     * @param {Object} service - Service object
     * @param {Object} category - Category object (optional)
     * @param {string} type - Image type: 'card', 'hero', 'detail'
     * @returns {string} Image URL
     */
    function getServiceImage(service, category = null, type = 'card') {
        // 1. Service has direct image
        if (service && service.image) {
            return service.image;
        }
        
        // 2. Category has image
        if (category && category.image) {
            return category.image;
        }
        
        // 3. Use category icon-based placeholder
        if (category && category.icon && CATEGORY_PLACEHOLDERS[category.icon]) {
            return CATEGORY_PLACEHOLDERS[category.icon];
        }
        
        // 4. Fallback to service category ID placeholder
        if (service && service.categoryId) {
            const categoryIcon = getCategoryIconById(service.categoryId);
            if (categoryIcon && CATEGORY_PLACEHOLDERS[categoryIcon]) {
                return CATEGORY_PLACEHOLDERS[categoryIcon];
            }
        }
        
        // 5. Default placeholder based on type
        return type === 'hero' 
            ? DEFAULT_IMAGES.hero 
            : DEFAULT_IMAGES.service;
    }
    
    /**
     * Get category image with fallback
     * Priority: category.image → icon-based placeholder → default
     * 
     * @param {Object} category - Category object
     * @param {string} type - Image type: 'card', 'hero'
     * @returns {string} Image URL
     */
    function getCategoryImage(category, type = 'card') {
        // 1. Category has direct image
        if (category && category.image) {
            return category.image;
        }
        
        // 2. Use icon-based placeholder
        if (category && category.icon && CATEGORY_PLACEHOLDERS[category.icon]) {
            return CATEGORY_PLACEHOLDERS[category.icon];
        }
        
        // 3. Default placeholder
        return type === 'hero' 
            ? DEFAULT_IMAGES.hero 
            : DEFAULT_IMAGES.category;
    }
    
    /**
     * Get category icon by ID (helper function)
     */
    function getCategoryIconById(categoryId) {
        const iconMap = {
            'facial': 'spa',
            'medical-treatment': 'medical_services',
            'advanced-treatment': 'healing',
            'anti-aging': 'face_retouching_natural',
            'head-spa': 'self_improvement',
            'body-treatment': 'accessibility_new',
            'massage': 'hot_tub',
            'pmu': 'brush',
            'lashes': 'visibility',
            'packages': 'card_giftcard',
            'waxing': 'soap',
            'laser-hair-removal': 'flash_on',
            'body': 'accessibility_new',
            'laser': 'flash_on'
        };
        return iconMap[categoryId] || 'spa';
    }
    
    /**
     * Handle image load error
     * Automatically set fallback image when image fails to load
     * 
     * @param {HTMLImageElement} imgElement - Image element
     * @param {string} fallbackUrl - Fallback image URL
     */
    function handleImageError(imgElement, fallbackUrl = null) {
        if (!imgElement) return;
        
        // Prevent infinite loop if fallback also fails
        if (imgElement.dataset.fallbackAttempted === 'true') {
            console.warn('Image fallback failed:', imgElement.src);
            return;
        }
        
        imgElement.dataset.fallbackAttempted = 'true';
        imgElement.src = fallbackUrl || DEFAULT_IMAGES.service;
    }
    
    /**
     * Apply fallback handler to all service images
     */
    function applyImageFallbacks() {
        const images = document.querySelectorAll('img[data-fallback]');
        images.forEach(img => {
            img.addEventListener('error', function() {
                const fallback = this.dataset.fallback || DEFAULT_IMAGES.service;
                handleImageError(this, fallback);
            }, { once: true });
        });
    }
    
    /**
     * Create an image element with automatic fallback
     * 
     * @param {string} src - Image source URL
     * @param {string} alt - Alt text
     * @param {string} fallback - Fallback image URL
     * @returns {HTMLImageElement}
     */
    function createImageWithFallback(src, alt = '', fallback = null) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = alt;
        img.loading = 'lazy';
        
        if (fallback) {
            img.dataset.fallback = fallback;
            img.dataset.fallbackAttempted = 'false';
            img.addEventListener('error', function() {
                if (this.dataset.fallbackAttempted === 'false') {
                    this.dataset.fallbackAttempted = 'true';
                    handleImageError(this, fallback);
                }
            }, { once: true });
        }
        
        return img;
    }
    
    /**
     * Set image with one-time fallback (prevents infinity loop)
     * 
     * @param {HTMLImageElement} img - Image element
     * @param {string} src - Image source URL
     * @param {string} fallbackType - 'avatar', 'treatment', 'journey', or custom URL
     */
    function setImageWithFallback(img, src, fallbackType = 'treatment') {
        if (!img || !(img instanceof HTMLImageElement)) {
            console.error('[Image Fallback] Invalid image element');
            return;
        }

        const fallbackSrc = DEFAULT_IMAGES[fallbackType] || fallbackType;
        
        img.src = src;
        img.dataset.fallbackAttempted = 'false';
        
        img.onerror = function() {
            if (this.dataset.fallbackAttempted === 'false') {
                this.dataset.fallbackAttempted = 'true';
                console.warn(`[Image Fallback] Failed to load: ${src}`);
                this.src = fallbackSrc;
            } else {
                console.error(`[Image Fallback] Fallback also failed: ${src}`);
                this.style.opacity = '0.3'; // Dim broken image instead of hiding
            }
        };
    }
    
    // Export to global scope
    window.ImageFallback = {
        getServiceImage,
        getCategoryImage,
        handleImageError,
        applyImageFallbacks,
        createImageWithFallback,
        setImageWithFallback,
        DEFAULT_IMAGES,
        CATEGORY_PLACEHOLDERS
    };
    
    // Auto-apply fallbacks on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyImageFallbacks);
    } else {
        applyImageFallbacks();
    }
    
})();
