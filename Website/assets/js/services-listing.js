/**
 * IVY Beauty & Spa - Services Listing
 * Handles all services rendering with 3 view modes
 */

(function() {
    'use strict';
    
    // State
    let allServices = [];
    let currentView = 'grid';
    let currentSort = 'default';
    let currentLang = 'vi';
    
    // DOM Elements
    const servicesGrid = document.getElementById('servicesListingGrid');
    const loader = document.getElementById('listingLoader');
    const emptyState = document.getElementById('listingEmpty');
    const viewToggleBtns = document.querySelectorAll('.view-toggle-btn');
    const sortSelect = document.getElementById('sortServices');
    
    /**
     * Initialize Services Listing
     */
    async function init() {
        // Get current language
        currentLang = localStorage.getItem('ivy_language') || 'vi';
        
        // Setup event listeners
        setupViewToggle();
        setupSort();
        setupLanguageListener();
        
        // Load services data
        await loadServices();
        
        // Render services
        renderServices();
    }
    
    /**
     * Setup View Mode Toggle
     */
    function setupViewToggle() {
        viewToggleBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // Update active state
                viewToggleBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Update view mode
                currentView = this.dataset.view;
                updateViewMode();
            });
        });
    }
    
    /**
     * Update Grid View Mode
     */
    function updateViewMode() {
        servicesGrid.className = `services-grid view-${currentView}`;
        renderServices();
    }
    
    /**
     * Setup Sort Dropdown
     */
    function setupSort() {
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                currentSort = this.value;
                renderServices();
            });
        }
    }
    
    /**
     * Setup Language Change Listener
     */
    function setupLanguageListener() {
        // i18n.subscribe
        if (window.i18n && typeof window.i18n.subscribe === 'function') {
            window.i18n.subscribe((newLang) => {
                currentLang = newLang;
                renderServices();
            });
        }
        
        // languageChanged event
        window.addEventListener('languageChanged', (event) => {
            currentLang = event.detail?.language || localStorage.getItem('ivy_language') || 'vi';
            renderServices();
        });
    }
    
    /**
     * Load Services from JSON
     */
    async function loadServices() {
        try {
            showLoader();
            
            const response = await fetch('assets/data/services.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Flatten all services from all categories
            allServices = [];
            if (data.categories) {
                data.categories.forEach(category => {
                    if (category.services) {
                        category.services.forEach(service => {
                            allServices.push({
                                ...service,
                                categoryName: category.name,
                                categorySlug: category.slug,
                                categoryIcon: category.icon || 'spa'
                            });
                        });
                    }
                });
            }
            
            hideLoader();
        } catch (error) {
            console.error('Error loading services:', error);
            hideLoader();
            showEmptyState();
        }
    }
    
    /**
     * Sort Services
     */
    function sortServices(services) {
        const sorted = [...services];
        
        switch (currentSort) {
            case 'name-asc':
                sorted.sort((a, b) => {
                    const nameA = a.name?.[currentLang] || '';
                    const nameB = b.name?.[currentLang] || '';
                    return nameA.localeCompare(nameB, currentLang);
                });
                break;
                
            case 'name-desc':
                sorted.sort((a, b) => {
                    const nameA = a.name?.[currentLang] || '';
                    const nameB = b.name?.[currentLang] || '';
                    return nameB.localeCompare(nameA, currentLang);
                });
                break;
                
            case 'price-asc':
                sorted.sort((a, b) => {
                    const priceA = parseFloat(a.price?.from || 0);
                    const priceB = parseFloat(b.price?.from || 0);
                    return priceA - priceB;
                });
                break;
                
            case 'price-desc':
                sorted.sort((a, b) => {
                    const priceA = parseFloat(a.price?.from || 0);
                    const priceB = parseFloat(b.price?.from || 0);
                    return priceB - priceA;
                });
                break;
                
            default:
                // Keep default order
                break;
        }
        
        return sorted;
    }
    
    /**
     * Render Services
     */
    function renderServices() {
        if (!servicesGrid) return;
        
        if (allServices.length === 0) {
            showEmptyState();
            return;
        }
        
        hideEmptyState();
        
        const sortedServices = sortServices(allServices);
        
        servicesGrid.innerHTML = sortedServices.map(service => {
            switch (currentView) {
                case 'list':
                    return renderListView(service);
                case 'card':
                    return renderCardView(service);
                default:
                    return renderGridView(service);
            }
        }).join('');
        
        // Add click listeners
        addServiceClickListeners();
    }
    
    /**
     * Render Grid View (Compact)
     */
    function renderGridView(service) {
        const name = service.name?.[currentLang] || service.name?.vi || '';
        const description = service.description?.[currentLang] || service.description?.vi || '';
        const categoryName = service.categoryName?.[currentLang] || service.categoryName?.vi || '';
        const priceText = formatPrice(service.price);
        const duration = service.duration?.[currentLang] || service.duration?.vi || '';
        
        return `
            <div class="service-grid-card" data-service-id="${service.id}">
                <div class="service-grid-image">
                    <img src="${service.image || 'assets/images/placeholder-service.jpg'}" 
                         alt="${name}"
                         loading="lazy">
                </div>
                <div class="service-grid-content">
                    <div class="service-grid-category">
                        <span class="material-icons">${service.categoryIcon}</span>
                        ${categoryName}
                    </div>
                    <h3 class="service-grid-title">${name}</h3>
                    <p class="service-grid-description">${description}</p>
                    <div class="service-grid-meta">
                        <div class="service-grid-price">${priceText}</div>
                        ${duration ? `<div class="service-grid-duration">
                            <span class="material-icons">schedule</span>
                            ${duration}
                        </div>` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Render List View (Horizontal)
     */
    function renderListView(service) {
        const name = service.name?.[currentLang] || service.name?.vi || '';
        const description = service.description?.[currentLang] || service.description?.vi || '';
        const categoryName = service.categoryName?.[currentLang] || service.categoryName?.vi || '';
        const priceText = formatPrice(service.price);
        const duration = service.duration?.[currentLang] || service.duration?.vi || '';
        
        return `
            <div class="service-list-card" data-service-id="${service.id}">
                <div class="service-list-image">
                    <img src="${service.image || 'assets/images/placeholder-service.jpg'}" 
                         alt="${name}"
                         loading="lazy">
                </div>
                <div class="service-list-content">
                    <div class="service-list-header">
                        <div class="service-list-category">
                            <span class="material-icons">${service.categoryIcon}</span>
                            ${categoryName}
                        </div>
                        <h3 class="service-list-title">${name}</h3>
                    </div>
                    <p class="service-list-description">${description}</p>
                    <div class="service-list-footer">
                        <div class="service-list-meta">
                            <div class="service-list-price">${priceText}</div>
                            ${duration ? `<div class="service-list-duration">
                                <span class="material-icons">schedule</span>
                                ${duration}
                            </div>` : ''}
                        </div>
                        <button class="service-list-btn" aria-label="View Details">
                            <span class="material-icons">arrow_forward</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Render Card View (Glassmorphism Overlay)
     */
    function renderCardView(service) {
        const name = service.name?.[currentLang] || service.name?.vi || '';
        const description = service.description?.[currentLang] || service.description?.vi || '';
        const categoryName = service.categoryName?.[currentLang] || service.categoryName?.vi || '';
        const priceText = formatPrice(service.price);
        
        // i18n labels
        const bookNowText = currentLang === 'vi' ? 'Đặt Lịch' : 'Book Now';
        const quickViewText = currentLang === 'vi' ? 'Xem Nhanh' : 'Quick View';
        const detailsText = currentLang === 'vi' ? 'Chi Tiết' : 'Details';
        
        return `
            <div class="service-card-overlay" 
                 data-service-id="${service.id}"
                 tabindex="0"
                 role="button"
                 aria-label="${name} - ${categoryName}">
                <div class="service-card-image">
                    <img src="${service.image || 'assets/images/placeholder-service.jpg'}" 
                         alt="${name}"
                         loading="lazy">
                </div>
                <div class="service-card-content">
                    <div class="service-card-badge">
                        <span class="material-icons" aria-hidden="true">${service.categoryIcon}</span>
                    </div>
                    <div class="service-card-info">
                        <div class="service-card-category">${categoryName}</div>
                        <h3 class="service-card-title">${name}</h3>
                        <div class="service-card-price">${priceText}</div>
                        <p class="service-card-description">${description}</p>
                        
                        <!-- Action Buttons (hidden by default, shown on hover) -->
                        <div class="service-card-actions">
                            <button class="service-card-btn btn-book" 
                                    data-action="book"
                                    aria-label="${bookNowText} ${name}">
                                <span class="material-icons">event_available</span>
                                <span>${bookNowText}</span>
                            </button>
                            <button class="service-card-btn btn-quick-view" 
                                    data-action="quick-view"
                                    aria-label="${quickViewText} ${name}">
                                <span class="material-icons">visibility</span>
                                <span>${quickViewText}</span>
                            </button>
                            <button class="service-card-btn btn-details" 
                                    data-action="details"
                                    aria-label="${detailsText} ${name}">
                                <span class="material-icons">arrow_forward</span>
                                <span>${detailsText}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Format Price
     */
    function formatPrice(price) {
        if (!price) return '';
        
        if (price.from && price.to) {
            return `${Number(price.from).toLocaleString('vi-VN')}₫ - ${Number(price.to).toLocaleString('vi-VN')}₫`;
        } else if (price.from) {
            return `${Number(price.from).toLocaleString('vi-VN')}₫`;
        }
        return '';
    }
    
    /**
     * Add Click Listeners to Service Cards
     */
    function addServiceClickListeners() {
        const serviceCards = servicesGrid.querySelectorAll('[data-service-id]');
        serviceCards.forEach(card => {
            card.style.cursor = 'pointer';
            
            // Handle button clicks (prevent card click propagation)
            const buttons = card.querySelectorAll('.service-card-btn');
            buttons.forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation(); // Prevent card click
                    const action = this.dataset.action;
                    const serviceId = card.dataset.serviceId;
                    handleCardAction(action, serviceId);
                });
            });
            
            // Card click (only if not clicking buttons)
            card.addEventListener('click', function(e) {
                // If click is on button or its children, ignore
                if (e.target.closest('.service-card-btn')) return;
                
                const serviceId = this.dataset.serviceId;
                window.location.href = `service-detail.html?id=${serviceId}`;
            });
            
            // Keyboard support (Enter or Space)
            card.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const serviceId = this.dataset.serviceId;
                    window.location.href = `service-detail.html?id=${serviceId}`;
                }
            });
        });
    }
    
    /**
     * Handle Card Action Buttons
     */
    function handleCardAction(action, serviceId) {
        switch(action) {
            case 'book':
                // Open booking modal
                if (window.openBookingModal) {
                    window.openBookingModal(serviceId);
                }
                break;
            case 'quick-view':
                // Open quick view modal
                if (window.openQuickViewModal) {
                    window.openQuickViewModal(serviceId);
                }
                break;
            case 'details':
                // Navigate to detail page
                window.location.href = `service-detail.html?id=${serviceId}`;
                break;
        }
    }
    
    /**
     * Show/Hide Loader
     */
    function showLoader() {
        if (loader) loader.style.display = 'flex';
        if (servicesGrid) servicesGrid.style.display = 'none';
    }
    
    function hideLoader() {
        if (loader) loader.style.display = 'none';
        if (servicesGrid) servicesGrid.style.display = 'grid';
    }
    
    /**
     * Show/Hide Empty State
     */
    function showEmptyState() {
        if (emptyState) emptyState.style.display = 'flex';
        if (servicesGrid) servicesGrid.style.display = 'none';
    }
    
    function hideEmptyState() {
        if (emptyState) emptyState.style.display = 'none';
    }
    
    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Export for external access
    window.ServicesListing = {
        refresh: renderServices,
        setView: (view) => {
            currentView = view;
            updateViewMode();
        },
        setSort: (sort) => {
            currentSort = sort;
            renderServices();
        }
    };
})();
