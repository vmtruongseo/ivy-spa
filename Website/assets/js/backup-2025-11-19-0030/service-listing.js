(function() {
    'use strict';
    
    const container = document.getElementById('serviceGridContainer');
    if (!container) return;
    
    // Get category ID from data attribute
    const categoryId = document.querySelector('[data-category-id]')?.dataset.categoryId;
    if (!categoryId) {
        console.error('No category ID found');
        return;
    }
    
    let cachedServices = null;
    let cachedCategory = null;
    
    // Load services data
    function loadServices() {
        fetch('../assets/data/services.json')
            .then(res => res.json())
            .then(data => {
                const categories = data.categories || [];
                const services = data.services || [];
                
                const category = categories.find(cat => cat.id === categoryId);
                if (!category) {
                    console.error('Category not found:', categoryId);
                    const lang = localStorage.getItem('language') || 'vi';
                    container.innerHTML = `
                        <div style="text-align: center; padding: 40px; color: rgba(43,44,40,0.6);">
                            <p>${lang === 'vi' ? 'Danh mục không tồn tại.' : 'Category not found.'}</p>
                        </div>
                    `;
                    return;
                }
                
                // Filter services by categoryId
                const categoryServices = services.filter(s => s.categoryId === categoryId);
                
                // Cache data for language switching
                cachedServices = categoryServices;
                cachedCategory = category;
                
                renderServices(categoryServices, category);
            })
            .catch(err => {
                console.error('Failed to load services:', err);
                const lang = localStorage.getItem('language') || 'vi';
                container.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: rgba(43,44,40,0.6);">
                        <p>${lang === 'vi' ? 'Không thể tải danh sách dịch vụ. Vui lòng thử lại sau.' : 'Failed to load services. Please try again.'}</p>
                    </div>
                `;
            });
    }
    
    // Initial load
    loadServices();
    
    // Re-render on language change
    window.addEventListener('languageChanged', function() {
        console.log('[Service Listing] Language changed event received');
        if (cachedServices && cachedCategory) {
            console.log('[Service Listing] Re-rendering with cached data');
            renderServices(cachedServices, cachedCategory);
        } else {
            console.log('[Service Listing] No cache, reloading from server');
            loadServices();
        }
    });
    
    function renderServices(services, category) {
        console.log('[Service Listing] renderServices called with', services.length, 'services');
        const lang = localStorage.getItem('language') || 'vi';
        console.log('[Service Listing] Current language:', lang);
        
        if (!services || services.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: rgba(43,44,40,0.6);">
                    <p data-i18n="serviceFilter.noResults">Chưa có dịch vụ nào trong danh mục này.</p>
                </div>
            `;
            return;
        }
        
        const categoryIcon = category?.icon || 'spa';
        
        container.innerHTML = services.map(service => {
            // Get service name with i18n support
            const serviceName = typeof service.name === 'object' 
                ? (service.name[lang] || service.name.vi || service.name.en)
                : service.name || 'Service';
            
            // Get description with i18n support
            const description = typeof service.description === 'object'
                ? (service.description[lang] || service.description.vi || service.description.en)
                : (service.description || '');
            
            const imageUrl = service.image || getServiceImage(service.id);
            
            // Duration text
            const durationText = typeof service.duration === 'number'
                ? `${service.duration} ${lang === 'vi' ? 'phút' : 'min'}`
                : service.duration || '';
            
            // Labels for UI
            const labels = {
                detail: lang === 'vi' ? 'Chi Tiết' : 'Details',
                bookNow: lang === 'vi' ? 'Đặt Lịch' : 'Book Now',
                newCustomersOnly: lang === 'vi' ? 'Chỉ Khách Mới' : 'New Customers Only'
            };
            
            return `
            <div class="service-card">
                <div class="service-card-image" data-icon="${categoryIcon}">
                    <img src="${imageUrl}" 
                         alt="${serviceName}"
                         loading="lazy"
                         onerror="handleImageError(this)">
                </div>
                
                <div class="service-card-content">
                    <div class="service-card-header">
                        <h3>
                            <a href="${getServiceUrl(service.id)}">${serviceName}</a>
                        </h3>
                        <span class="service-price">${formatPrice(service.price, service.isFree, lang)}</span>
                    </div>
                    
                    <p class="service-description">${description}</p>
                    
                    <div class="service-details">
                        ${durationText ? `
                            <div class="service-detail">
                                <span class="material-icons">schedule</span>
                                <span>${durationText}</span>
                            </div>
                        ` : ''}
                        ${service.isFirstTimeOnly ? `
                            <div class="service-detail">
                                <span class="material-icons">new_releases</span>
                                <span>${labels.newCustomersOnly}</span>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="service-card-footer">
                        <a href="${getServiceUrl(service.id)}" class="btn btn-secondary">
                            <span class="material-icons">info</span>
                            <span>${labels.detail}</span>
                        </a>
                        <button class="btn btn-primary booking-trigger" 
                                data-service-id="${service.id}">
                            <span class="material-icons">calendar_month</span>
                            <span>${labels.bookNow}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        }).join('');
        
        // Add booking event listeners
        container.querySelectorAll('.booking-trigger').forEach(btn => {
            btn.addEventListener('click', function() {
                const serviceId = this.dataset.serviceId;
                
                // Open booking modal with pre-selected service
                if (typeof window.openBookingModalWithService === 'function') {
                    window.openBookingModalWithService(serviceId);
                } else {
                    console.error('openBookingModalWithService not found');
                    // Fallback - trigger event
                    const event = new CustomEvent('openBookingModal', {
                        detail: { serviceId }
                    });
                    document.dispatchEvent(event);
                }
            });
        });
    }
    
    function getServiceImage(serviceId) {
        // Map service IDs to image paths
        const imageMap = {
            'hydrafacial': '../assets/images/services/hydrafacial.jpg',
            'acne-treatment': '../assets/images/services/acne-treatment.jpg',
            'anti-aging': '../assets/images/services/anti-aging.jpg',
            // Add more mappings as needed
        };
        return imageMap[serviceId] || `../assets/images/services/${serviceId}.jpg`;
    }
    
    function getServiceUrl(serviceId) {
        // Use dynamic service detail URL with ID parameter
        return `/service-detail.html?id=${serviceId}`;
    }
    
    function formatPrice(price, isFree, lang = 'vi') {
        if (isFree) return lang === 'vi' ? 'Miễn Phí' : 'Free';
        if (!price || price === 0) return lang === 'vi' ? 'Liên hệ' : 'Contact';
        
        // Handle object format: { display, from, to }
        if (typeof price === 'object') {
            if (price.display) {
                return typeof price.display === 'object' 
                    ? (price.display[lang] || price.display.vi || price.display.en)
                    : price.display;
            } else if (price.from && price.to) {
                return `$${price.from} - $${price.to}`;
            } else if (price.from) {
                return lang === 'vi' ? `Từ $${price.from}` : `From $${price.from}`;
            }
        }
        
        // Handle string format
        if (typeof price === 'string' && price.includes('-')) {
            return price; // Already formatted range like "$75-$95"
        }
        
        // Handle number format
        return `$${price}`;
    }
    
    // Handle image load errors - replace with category icon
    window.handleImageError = function(img) {
        // Prevent infinite loop
        img.onerror = null;
        
        const container = img.parentElement;
        const icon = container.getAttribute('data-icon') || 'spa';
        
        // Remove img and replace with icon
        container.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(10, 186, 181, 0.08) 0%, rgba(10, 186, 181, 0.03) 100%);">
                <span class="material-icons" style="font-size: 64px; color: var(--color-primary, #0ABAB5); opacity: 0.6;">${icon}</span>
            </div>
        `;
    };
})();
