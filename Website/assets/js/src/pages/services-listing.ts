/**
 * IVY Beauty & Spa - Services Listing
 * Handles all services rendering with 3 view modes: grid, list, card
 * 
 * @module pages/services-listing
 * @version 2.0.0 (TypeScript)
 */

import type { Service, ServiceCategory, Language, LocalizedString } from '@/types/global';

// ========================================
// TYPE DEFINITIONS
// ========================================

type ViewMode = 'grid' | 'list' | 'card';
type SortMode = 'default' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

interface ServiceWithCategory extends Service {
    categoryName?: LocalizedString;
    categorySlug?: string;
    categoryIcon?: string;
}

interface ServicesListingAPI {
    refresh: () => void;
    setView: (view: ViewMode) => void;
    setSort: (sort: SortMode) => void;
}

// ========================================
// STATE MANAGEMENT
// ========================================

let allServices: ServiceWithCategory[] = [];
let currentView: ViewMode = 'grid';
let currentSort: SortMode = 'default';
let currentLang: Language = 'vi';

// ========================================
// DOM REFERENCES
// ========================================

let servicesGrid: HTMLElement | null = null;
let loader: HTMLElement | null = null;
let emptyState: HTMLElement | null = null;
let viewToggleBtns: NodeListOf<Element> | null = null;
let sortSelect: HTMLSelectElement | null = null;

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize Services Listing
 */
async function init(): Promise<void> {
    // Get DOM references
    servicesGrid = document.getElementById('servicesListingGrid');
    loader = document.getElementById('listingLoader');
    emptyState = document.getElementById('listingEmpty');
    viewToggleBtns = document.querySelectorAll('.view-toggle-btn');
    sortSelect = document.getElementById('sortServices') as HTMLSelectElement | null;

    // Get current language
    currentLang = (localStorage.getItem('ivy_language') as Language) || 'vi';

    // Setup event listeners
    setupViewToggle();
    setupSort();
    setupLanguageListener();

    // Load services data
    await loadServices();

    // Render services
    renderServices();
}

// ========================================
// EVENT HANDLERS SETUP
// ========================================

/**
 * Setup View Mode Toggle
 */
function setupViewToggle(): void {
    if (!viewToggleBtns) return;

    viewToggleBtns.forEach(btn => {
        btn.addEventListener('click', function(this: Element) {
            if (!(this instanceof HTMLElement)) return;

            // Update active state
            viewToggleBtns!.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Update view mode
            const view = this.dataset['view'] as ViewMode;
            if (view) {
                currentView = view;
                updateViewMode();
            }
        });
    });
}

/**
 * Update Grid View Mode
 */
function updateViewMode(): void {
    if (!servicesGrid) return;
    servicesGrid.className = `services-grid view-${currentView}`;
    renderServices();
}

/**
 * Setup Sort Dropdown
 */
function setupSort(): void {
    if (!sortSelect) return;

    sortSelect.addEventListener('change', function(this: HTMLSelectElement) {
        currentSort = this.value as SortMode;
        renderServices();
    });
}

/**
 * Setup Language Change Listener
 */
function setupLanguageListener(): void {
    // i18n.subscribe
    if (window.i18n && typeof window.i18n.subscribe === 'function') {
        window.i18n.subscribe((newLang: Language) => {
            currentLang = newLang;
            renderServices();
        });
    }

    // languageChanged event
    window.addEventListener('languageChanged', (event: Event) => {
        const customEvent = event as CustomEvent<{ language?: Language }>;
        currentLang = customEvent.detail?.language || (localStorage.getItem('ivy_language') as Language) || 'vi';
        renderServices();
    });
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load Services from JSON
 */
async function loadServices(): Promise<void> {
    try {
        showLoader();

        const response = await fetch('assets/data/services.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: { categories: ServiceCategory[] } = await response.json();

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

// ========================================
// SORTING
// ========================================

/**
 * Sort Services
 */
function sortServices(services: ServiceWithCategory[]): ServiceWithCategory[] {
    const sorted = [...services];

    switch (currentSort) {
        case 'name-asc':
            sorted.sort((a, b) => {
                const nameA = (typeof a.name === 'object' ? a.name[currentLang] : a.name) || '';
                const nameB = (typeof b.name === 'object' ? b.name[currentLang] : b.name) || '';
                return nameA.localeCompare(nameB, currentLang);
            });
            break;

        case 'name-desc':
            sorted.sort((a, b) => {
                const nameA = (typeof a.name === 'object' ? a.name[currentLang] : a.name) || '';
                const nameB = (typeof b.name === 'object' ? b.name[currentLang] : b.name) || '';
                return nameB.localeCompare(nameA, currentLang);
            });
            break;

        case 'price-asc':
            sorted.sort((a, b) => {
                const priceA = a.price || 0;
                const priceB = b.price || 0;
                return priceA - priceB;
            });
            break;

        case 'price-desc':
            sorted.sort((a, b) => {
                const priceA = a.price || 0;
                const priceB = b.price || 0;
                return priceB - priceA;
            });
            break;

        default:
            // Keep default order
            break;
    }

    return sorted;
}

// ========================================
// RENDERING
// ========================================

/**
 * Render Services
 */
function renderServices(): void {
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
 * Get localized text
 */
function getLocalizedText(text: string | LocalizedString | undefined, fallback: string = ''): string {
    if (!text) return fallback;
    if (typeof text === 'string') return text;
    return text[currentLang] || text.vi || fallback;
}

/**
 * Render Grid View (Compact)
 */
function renderGridView(service: ServiceWithCategory): string {
    const name = getLocalizedText(service.name);
    const description = getLocalizedText(service.description);
    const categoryName = getLocalizedText(service.categoryName);
    const priceText = formatPrice(service.price);
    const duration = typeof service.duration === 'number' ? `${service.duration} phút` : '';

    return `
        <div class="service-grid-card" data-service-id="${service.id}">
            <div class="service-grid-image">
                <img src="${service.image || 'assets/images/placeholder-service.jpg'}" 
                     alt="${name}"
                     loading="lazy">
            </div>
            <div class="service-grid-content">
                <div class="service-grid-category">
                    <span class="material-icons">${service.categoryIcon || 'spa'}</span>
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
function renderListView(service: ServiceWithCategory): string {
    const name = getLocalizedText(service.name);
    const description = getLocalizedText(service.description);
    const categoryName = getLocalizedText(service.categoryName);
    const priceText = typeof service.price === 'number' ? `${service.price.toLocaleString('vi-VN')}₫` : formatPrice(service.price);
    const duration = typeof service.duration === 'number' ? `${service.duration} phút` : '';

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
                        <span class="material-icons">${service.categoryIcon || 'spa'}</span>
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
function renderCardView(service: ServiceWithCategory): string {
    const name = getLocalizedText(service.name);
    const description = getLocalizedText(service.description);
    const categoryName = getLocalizedText(service.categoryName);
    const priceText = typeof service.price === 'number' ? `${service.price.toLocaleString('vi-VN')}₫` : formatPrice(service.price);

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
                    <span class="material-icons" aria-hidden="true">${service.categoryIcon || 'spa'}</span>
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

// ========================================
// UTILITIES
// ========================================

/**
 * Format Price
 */
function formatPrice(price: number | undefined): string {
    if (!price) return '';
    return `${price.toLocaleString('vi-VN')}₫`;
}

/**
 * Add Click Listeners to Service Cards
 */
function addServiceClickListeners(): void {
    if (!servicesGrid) return;

    const serviceCards = servicesGrid.querySelectorAll('[data-service-id]');
    serviceCards.forEach(card => {
        if (!(card instanceof HTMLElement)) return;

        card.style.cursor = 'pointer';

        // Handle button clicks (prevent card click propagation)
        const buttons = card.querySelectorAll('.service-card-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', function(this: Element, e: Event) {
                e.stopPropagation(); // Prevent card click
                if (!(this instanceof HTMLElement)) return;

                const action = this.dataset['action'];
                const serviceId = card.dataset['serviceId'];
                if (action && serviceId) {
                    handleCardAction(action, serviceId);
                }
            });
        });

        // Card click (only if not clicking buttons)
        card.addEventListener('click', function(this: HTMLElement, e: Event) {
            // If click is on button or its children, ignore
            if ((e.target as HTMLElement).closest('.service-card-btn')) return;

            const serviceId = this.dataset['serviceId'];
            if (serviceId) {
                window.location.href = `service-detail.html?id=${serviceId}`;
            }
        });

        // Keyboard support (Enter or Space)
        card.addEventListener('keydown', function(this: HTMLElement, e: KeyboardEvent) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const serviceId = this.dataset['serviceId'];
                if (serviceId) {
                    window.location.href = `service-detail.html?id=${serviceId}`;
                }
            }
        });
    });
}

/**
 * Handle Card Action Buttons
 */
function handleCardAction(action: string, serviceId: string): void {
    switch (action) {
        case 'book':
            // Open booking modal
            if (window.openBookingModalWithService) {
                window.openBookingModalWithService(serviceId);
            }
            break;
        case 'quick-view':
            // Open quick view modal
            if (window.openQuickView) {
                window.openQuickView(serviceId);
            }
            break;
        case 'details':
            // Navigate to detail page
            window.location.href = `service-detail.html?id=${serviceId}`;
            break;
    }
}

// ========================================
// LOADER & EMPTY STATE
// ========================================

/**
 * Show/Hide Loader
 */
function showLoader(): void {
    if (loader) loader.style.display = 'flex';
    if (servicesGrid) servicesGrid.style.display = 'none';
}

function hideLoader(): void {
    if (loader) loader.style.display = 'none';
    if (servicesGrid) servicesGrid.style.display = 'grid';
}

/**
 * Show/Hide Empty State
 */
function showEmptyState(): void {
    if (emptyState) emptyState.style.display = 'flex';
    if (servicesGrid) servicesGrid.style.display = 'none';
}

function hideEmptyState(): void {
    if (emptyState) emptyState.style.display = 'none';
}

// ========================================
// AUTO-INITIALIZATION
// ========================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ========================================
// EXPORTS & WINDOW GLOBALS
// ========================================

const servicesListingAPI: ServicesListingAPI = {
    refresh: renderServices,
    setView: (view: ViewMode) => {
        currentView = view;
        updateViewMode();
    },
    setSort: (sort: SortMode) => {
        currentSort = sort;
        renderServices();
    }
};

// Export for external access
window.ServicesListing = servicesListingAPI;

// Declare global interface
declare global {
    interface Window {
        ServicesListing: ServicesListingAPI;
    }
}

export { init, renderServices, servicesListingAPI };
