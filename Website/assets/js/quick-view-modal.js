/**
 * Quick View Modal - Service Preview
 * IVY Beauty & Spa
 * 
 * Allows users to quickly preview service details without navigating away
 * Supports bilingual content (VI/EN) and dark mode
 */

(function() {
    'use strict';
    
    // State management
    let currentServiceId = null;
    let servicesData = null;
    let isModalOpen = false;
    
    /**
     * Initialize Quick View System
     */
    function initQuickView() {
        console.log('[Quick View] Initializing...');
        
        // Load services data
        loadServicesData();
        
        // Add event delegation for quick view buttons
        document.addEventListener('click', function(e) {
            const btn = e.target.closest('.btn-quick-view');
            if (btn) {
                e.preventDefault();
                e.stopPropagation();
                const serviceId = btn.dataset.serviceId;
                if (serviceId) {
                    openQuickView(serviceId);
                }
            }
        });
        
        // Close on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && isModalOpen) {
                closeQuickView();
            }
        });
        
        // Handle language change
        document.addEventListener('languageChanged', function(e) {
            if (isModalOpen && currentServiceId) {
                // Re-render with new language
                const service = servicesData?.services.find(s => s.id === currentServiceId);
                if (service) {
                    renderQuickView(service);
                }
            }
        });
        
        console.log('[Quick View] ✅ Initialized');
    }
    
    /**
     * Load services data from JSON
     */
    async function loadServicesData() {
        try {
            const baseUrl = window.BASE_URL || '';
            const response = await fetch(`${baseUrl}/assets/data/services.json`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            servicesData = data;
            console.log('[Quick View] Services data loaded:', data.services.length, 'services');
            
            return data;
        } catch (error) {
            console.error('[Quick View] Error loading services:', error);
            return null;
        }
    }
    
    /**
     * Open Quick View Modal
     * @param {string} serviceId - The service ID to display
     */
    async function openQuickView(serviceId) {
        console.log('[Quick View] Opening for service:', serviceId);
        currentServiceId = serviceId;
        
        const modal = document.getElementById('quickViewModal');
        if (!modal) {
            console.error('[Quick View] Modal element not found. Did you include service-quick-view-modal.html?');
            return;
        }
        
        // Show modal with loading state
        modal.style.display = 'flex';
        isModalOpen = true;
        showLoading();
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Fetch service data if not loaded
        if (!servicesData) {
            await loadServicesData();
        }
        
        if (!servicesData) {
            console.error('[Quick View] Failed to load services data');
            closeQuickView();
            return;
        }
        
        // Find service
        const service = servicesData.services.find(s => s.id === serviceId);
        if (!service) {
            console.error('[Quick View] Service not found:', serviceId);
            closeQuickView();
            return;
        }
        
        // Render service data
        setTimeout(() => {
            renderQuickView(service);
        }, 300); // Small delay for loading animation
    }
    
    /**
     * Show loading state
     */
    function showLoading() {
        const loading = document.querySelector('.quick-view-loading');
        const content = document.querySelector('.quick-view-content');
        
        if (loading) loading.style.display = 'block';
        if (content) content.style.display = 'none';
    }
    
    /**
     * Render Quick View with service data
     * @param {Object} service - Service object from services.json
     */
    function renderQuickView(service) {
        const lang = getCurrentLanguage();
        
        // Get category info
        const category = servicesData.categories.find(c => c.id === service.categoryId);
        const categoryName = category ? (category.name[lang] || category.name.vi) : '';
        
        // Service name
        const serviceName = service.name[lang] || service.name.vi;
        
        // Description (truncate to 250 chars for quick view)
        const description = service.description?.[lang] || service.description?.vi || '';
        const shortDesc = description.length > 250 
            ? description.substring(0, 250) + '...' 
            : description;
        
        // Price
        const price = formatPrice(service.price, service.isFree, lang);
        
        // Duration
        let duration = '';
        if (typeof service.duration === 'number') {
            duration = `${service.duration} ${lang === 'vi' ? 'phút' : 'min'}`;
        } else if (typeof service.duration === 'string') {
            duration = service.duration;
        } else if (service.duration?.[lang]) {
            duration = service.duration[lang];
        } else {
            duration = lang === 'vi' ? 'Liên hệ' : 'Contact';
        }
        
        // Image
        const baseUrl = window.BASE_URL || '';
        let imageUrl = service.image || (category ? category.image : null);
        
        // Fallback to placeholder if no image
        if (!imageUrl || imageUrl === 'https://via.placeholder.com/800x600') {
            imageUrl = 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=600&fit=crop';
        }
        
        // Ensure proper URL format
        if (imageUrl && !imageUrl.startsWith('http')) {
            imageUrl = baseUrl + imageUrl;
        }
        
        // Update DOM
        const categoryEl = document.querySelector('.quick-view-header .service-category');
        const nameEl = document.querySelector('.quick-view-header .service-name');
        const imageEl = document.querySelector('.quick-view-gallery img');
        const priceEl = document.querySelector('.info-item .value.price');
        const durationEl = document.querySelector('.info-item .value.duration');
        const descEl = document.querySelector('.service-description');
        const highlightsList = document.querySelector('.highlights-list');
        const detailsLink = document.querySelector('.full-details-link');
        
        if (categoryEl) categoryEl.textContent = categoryName;
        if (nameEl) nameEl.textContent = serviceName;
        
        if (imageEl) {
            imageEl.src = imageUrl;
            imageEl.alt = serviceName;
        }
        
        if (priceEl) priceEl.textContent = price;
        if (durationEl) durationEl.textContent = duration;
        if (descEl) descEl.textContent = shortDesc;
        
        // Highlights
        if (highlightsList) {
            if (service.highlights && service.highlights.length > 0) {
                highlightsList.innerHTML = service.highlights
                    .slice(0, 5) // Show max 5 highlights
                    .map(h => {
                        const text = h[lang] || h.vi || h;
                        return `<li>${text}</li>`;
                    })
                    .join('');
            } else {
                // Default highlights
                const defaults = lang === 'vi' 
                    ? ['Chuyên gia tư vấn 1-1', 'Công nghệ hiện đại', 'Bảo hành dài hạn', 'An toàn tuyệt đối']
                    : ['1-on-1 Expert Consultation', 'Advanced Technology', 'Long-term Warranty', 'Absolute Safety'];
                
                highlightsList.innerHTML = defaults.map(text => `<li>${text}</li>`).join('');
            }
        }
        
        // Full details link
        if (detailsLink) {
            detailsLink.href = `${baseUrl}/service-detail.html?id=${service.id}`;
        }
        
        // Hide loading, show content
        const loading = document.querySelector('.quick-view-loading');
        const content = document.querySelector('.quick-view-content');
        
        if (loading) loading.style.display = 'none';
        if (content) content.style.display = 'block';
        
        console.log('[Quick View] ✅ Rendered:', serviceName);
    }
    
    /**
     * Close Quick View Modal
     */
    function closeQuickView() {
        const modal = document.getElementById('quickViewModal');
        if (modal) {
            modal.style.display = 'none';
            currentServiceId = null;
            isModalOpen = false;
        }
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        console.log('[Quick View] Closed');
    }
    
    /**
     * Book from Quick View
     * Opens booking modal with pre-selected service
     */
    function bookFromQuickView() {
        if (!currentServiceId) {
            console.warn('[Quick View] No service selected for booking');
            return;
        }
        
        console.log('[Quick View] Booking service:', currentServiceId);
        
        // Close quick view
        closeQuickView();
        
        // Open booking modal with service pre-selected
        if (typeof window.openBookingModalWithService === 'function') {
            // Small delay to allow modal close animation
            setTimeout(() => {
                window.openBookingModalWithService(currentServiceId);
            }, 200);
        } else {
            console.error('[Quick View] Booking modal function not found');
        }
    }
    
    /**
     * Get current language
     * @returns {string} 'vi' or 'en'
     */
    function getCurrentLanguage() {
        // Check i18n system first
        if (window.i18n && typeof window.i18n.getLanguage === 'function') {
            return window.i18n.getLanguage();
        }
        
        // Fallback to localStorage
        const stored = localStorage.getItem('ivy_language');
        if (stored === 'en' || stored === 'vi') {
            return stored;
        }
        
        // Default to Vietnamese
        return 'vi';
    }
    
    /**
     * Format price for display
     * @param {number|Object} price - Price value or object with from/to
     * @param {boolean} isFree - Whether service is free
     * @param {string} lang - Language code
     * @returns {string} Formatted price string
     */
    function formatPrice(price, isFree, lang = 'vi') {
        // Free service
        if (isFree) {
            return lang === 'vi' ? 'Miễn Phí' : 'Free';
        }
        
        // No price set
        if (!price || price === 0) {
            return lang === 'vi' ? 'Liên hệ' : 'Contact';
        }
        
        // Price range (object with from/to)
        if (typeof price === 'object') {
            if (price.from && price.to) {
                return `$${price.from.toLocaleString('en-CA')} - $${price.to.toLocaleString('en-CA')}`;
            }
            if (price.from) {
                return `${lang === 'vi' ? 'Từ' : 'From'} $${price.from.toLocaleString('en-CA')}`;
            }
        }
        
        // Single price
        if (typeof price === 'number') {
            return `$${price.toLocaleString('en-CA')}`;
        }
        
        // Fallback
        return lang === 'vi' ? 'Liên hệ' : 'Contact';
    }
    
    /**
     * Export functions to window
     */
    window.openQuickView = openQuickView;
    window.closeQuickView = closeQuickView;
    window.bookFromQuickView = bookFromQuickView;
    window.initQuickView = initQuickView;
    
    /**
     * Auto-initialize when DOM is ready
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initQuickView);
    } else {
        initQuickView();
    }
    
    console.log('[Quick View Modal] Script loaded ✓');
})();
