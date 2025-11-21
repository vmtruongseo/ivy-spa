/**
 * Category Services Grid - Dynamic Loader
 * Loads services from services.json by category
 */

(function() {
    'use strict';
    
    let currentLanguage = 'vi';
    let currentCategoryId = null;
    let servicesData = null;
    let categoriesData = null;
    
    /**
     * Get category ID from URL parameter or filename
     */
    function getCategoryIdFromURL() {
        // First try URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const paramCategory = urlParams.get('id'); // Changed from 'category' to 'id'
        if (paramCategory) return paramCategory;
        
        // Fallback: detect from filename
        const pathname = window.location.pathname;
        const filename = pathname.split('/').pop().replace('.html', '');
        
        // Map filename to category ID
        const filenameMap = {
            'lashes': 'lashes',
            'pmu': 'pmu',
            'permanent-makeup': 'pmu',  // Alias
            'massage': 'massage',
            'facial': 'facial',
            'medical-treatment': 'medical-treatment',
            'advanced-treatment': 'advanced-treatment',
            'anti-aging': 'anti-aging',
            'head-spa': 'head-spa',
            'body-treatment': 'body-treatment',
            'waxing': 'waxing',
            'packages': 'packages'
        };
        
        return filenameMap[filename] || null;
    }
    
    /**
     * Load services data
     */
    async function loadServicesData() {
        try {
            const response = await fetch('../assets/data/services.json');
            if (!response.ok) throw new Error('Failed to load services data');
            const data = await response.json();
            servicesData = data.services;
            categoriesData = data.categories;
            return data;
        } catch (error) {
            console.error('Error loading services data:', error);
            return null;
        }
    }
    
    /**
     * Get category by ID
     */
    function getCategoryById(categoryId) {
        if (!categoriesData) return null;
        return categoriesData.find(cat => cat.id === categoryId);
    }
    
    /**
     * Get services by category
     */
    function getServicesByCategory(categoryId) {
        if (!servicesData) return [];
        return servicesData.filter(service => service.categoryId === categoryId);
    }
    
    /**
     * Get icon for category
     */
    function getCategoryIcon(categoryId) {
        const icons = {
            'professional-facials': 'spa',
            'medical-aesthetics': 'medical_services',
            'permanent-makeup': 'brush',
            'body-treatments': 'self_improvement',
            'eyelash-extensions': 'visibility',
            'advanced-skincare': 'biotech'
        };
        return icons[categoryId] || 'spa';
    }
    
    /**
     * Format price
     */
    function formatPrice(price, isFree = false) {
        if (isFree) {
            return currentLanguage === 'vi' ? 'Miễn Phí' : 'Free';
        }
        return `$${price}`;
    }
    
    /**
     * Render category header
     */
    function renderCategoryHeader(category) {
        const badge = document.getElementById('categoryBadge');
        const badgeText = document.getElementById('categoryBadgeText');
        const title = document.getElementById('categoryTitle');
        const subtitle = document.getElementById('categorySubtitle');
        
        if (badge && category) {
            const icon = badge.querySelector('.material-icons');
            if (icon) {
                icon.textContent = getCategoryIcon(category.id);
            }
        }
        
        if (badgeText && category) {
            badgeText.textContent = category.name[currentLanguage] || category.name.vi;
        }
        
        if (title && category) {
            title.innerHTML = `${currentLanguage === 'vi' ? 'Dịch Vụ' : 'Services'} <span class="title-highlight">${category.name[currentLanguage] || category.name.vi}</span>`;
        }
        
        if (subtitle && category) {
            subtitle.textContent = category.description[currentLanguage] || category.description.vi;
        }
    }
    
    /**
     * Render service card
     */
    function renderServiceCard(service) {
        const category = getCategoryById(service.categoryId);
        const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
        const categoryIcon = getCategoryIcon(service.categoryId);
        
        const serviceName = service.name[currentLanguage] || service.name.vi;
        const serviceDesc = service.description[currentLanguage] || service.description.vi;
        
        // Check if this is a best seller or premium service
        const isBestSeller = service.price >= 200 || service.featured;
        const isPremium = service.price >= 300;
        
        // Get image with fallback chain: service → category → icon → default
        const imageUrl = window.ImageFallback 
            ? window.ImageFallback.getServiceImage(service, category, 'card')
            : (service.image || 'assets/images/placeholder-service.jpg');
        
        return `
            <div class="service-card" data-service-id="${service.id}">
                <div class="card-image-wrapper">
                    <img src="${imageUrl}" 
                         alt="${serviceName}" 
                         loading="lazy"
                         onerror="this.src='/assets/images/placeholder-service.svg'; this.onerror=null;">
                    ${isBestSeller ? `
                        <div class="service-badge ${isPremium ? 'premium' : ''}">
                            <span class="material-icons">star</span>
                            ${isPremium ? 'PREMIUM' : 'BEST SELLER'}
                        </div>
                    ` : ''}
                </div>
                
                <div class="card-content">
                    <div class="card-category">
                        <span class="material-icons">${categoryIcon}</span>
                        <span>${categoryName}</span>
                    </div>
                    
                    <h3 class="card-title">${serviceName}</h3>
                    
                    <p class="card-description">${serviceDesc}</p>
                    
                    <div class="card-meta">
                        <div class="card-duration">
                            <span class="material-icons">schedule</span>
                            <span>${service.duration} ${currentLanguage === 'vi' ? 'phút' : 'mins'}</span>
                        </div>
                        <div class="card-price">${formatPrice(service.price, service.isFree)}</div>
                    </div>
                    
                    <div class="card-footer">
                        <button class="btn btn-outline btn-sm" onclick="viewServiceDetails('${service.id}')">
                            <span class="material-icons">info</span>
                            <span>${currentLanguage === 'vi' ? 'Chi Tiết' : 'View Details'}</span>
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="bookService('${service.id}')">
                            <span class="material-icons">event_available</span>
                            <span>${currentLanguage === 'vi' ? 'Đặt Lịch' : 'Book Now'}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Render services grid
     */
    function renderServicesGrid() {
        const grid = document.getElementById('categoryServicesGrid');
        if (!grid) return;
        
        const services = getServicesByCategory(currentCategoryId);
        
        if (services.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <span class="material-icons" style="font-size: 64px; color: var(--color-primary); opacity: 0.3;">inbox</span>
                    <p style="margin-top: 16px; font-size: 18px; color: rgba(43, 44, 40, 0.6);">
                        ${currentLanguage === 'vi' ? 'Không có dịch vụ nào trong danh mục này' : 'No services available in this category'}
                    </p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = services.map(service => renderServiceCard(service)).join('');
        
        // Add mobile touch handlers
        addCardTouchListeners();
    }
    
    /**
     * Add touch listeners for mobile
     */
    function addCardTouchListeners() {
        if (window.innerWidth <= 768) {
            const cards = document.querySelectorAll('.service-card');
            cards.forEach(card => {
                card.addEventListener('click', function(e) {
                    // Don't toggle if clicking a button
                    if (e.target.closest('button') || e.target.closest('a')) {
                        return;
                    }
                    this.classList.toggle('show-description');
                });
            });
        }
    }
    
    /**
     * Initialize
     */
    async function init() {
        // Get current language
        currentLanguage = localStorage.getItem('ivy-language') || 'vi';
        
        // Get category from URL
        currentCategoryId = getCategoryIdFromURL();
        
        if (!currentCategoryId) {
            console.warn('No category ID provided in URL');
            // Default to first category or show all
            currentCategoryId = 'professional-facials';
        }
        
        // Load data
        await loadServicesData();
        
        // Render
        const category = getCategoryById(currentCategoryId);
        renderCategoryHeader(category);
        renderServicesGrid();
        
        // Listen for language changes
        document.addEventListener('language-changed', function(e) {
            currentLanguage = e.detail.language;
            const category = getCategoryById(currentCategoryId);
            renderCategoryHeader(category);
            renderServicesGrid();
        });
    }
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Global functions
    window.viewServiceDetails = function(serviceId) {
        // Use dynamic service detail URL
        window.location.href = `/service-detail.html?id=${serviceId}`;
    };
    
    window.bookService = function(serviceId) {
        if (typeof window.openBookingModalWithService === 'function') {
            window.openBookingModalWithService(serviceId);
        } else {
            console.warn('Booking modal not available');
        }
    };
    
})();
