/**
 * Service Matrix - Dynamic Data Loader
 * Loads all categories and services from services.json
 * Renders service grid and pricing tabs with i18n support
 * 
 * @module pages/service-matrix
 * @version 2.0.0 (TypeScript)
 */

import type { Service, ServiceCategory, Language } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface ServicesData {
    categories: ServiceCategory[];
    services: Service[];
}

// ========================================
// MODULE STATE
// ========================================

let servicesData: ServicesData | null = null;
let currentLanguage: Language = 'vi';
let i18nReady = false;

// ========================================
// CATEGORY ICON MAPPING
// ========================================

const categoryIcons: Record<string, string> = {
    'professional-facials': 'spa',
    'medical-aesthetics': 'medical_services',
    'advanced-skincare': 'biotech',
    'anti-aging': 'face_retouching_natural',
    'head-spa': 'psychology_alt',
    'body-treatments': 'fitness_center',
    'massage': 'self_improvement',
    'permanent-makeup': 'brush',
    'eyelash-extensions': 'remove_red_eye',
    'value-packages': 'card_giftcard',
    'waxing': 'content_cut',
    'laser-hair-removal': 'flash_on'
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
    if (window.i18n && window.i18n.getLanguage) {
        return window.i18n.getLanguage() as Language;
    }
    const stored = localStorage.getItem('selectedLanguage') || 'vi';
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Update language from global language manager
 */
function updateLanguage(): void {
    currentLanguage = getCurrentLanguage();
}

/**
 * Check if i18n is ready
 */
function checkI18nReady(): boolean {
    return !!(window.i18n && (window.i18n as any).t && typeof (window.i18n as any).getLanguage === 'function');
}

/**
 * i18n helper with fallback
 */
function t(key: string): string {
    if (window.i18n && window.i18n.t) {
        return window.i18n.t(key);
    }
    // Fallback translations
    const fallbacks: Record<string, string> = {
        'serviceMatrix.servicesCount': 'Dịch Vụ',
        'serviceMatrix.viewAll': 'Xem Tất Cả',
        'serviceMatrix.viewOther': 'Xem {{count}} Dịch Vụ Khác',
        'serviceMatrix.savingsPercent': 'Tiết Kiệm 30%',
        'serviceMatrix.save': 'Tiết kiệm',
        'serviceMatrix.free': 'Miễn Phí'
    };
    return fallbacks[key] || key;
}

/**
 * Get category icon
 */
function getCategoryIcon(categoryId: string): string {
    return categoryIcons[categoryId] || 'category';
}

/**
 * Format price
 */
function formatPrice(price: number): string {
    if (!price || price === 0) return t('serviceMatrix.free');
    return `${price.toLocaleString()} CAD`;
}

/**
 * Get localized text
 */
function getLocalizedText(textObj: { vi: string; en: string } | undefined): string {
    if (!textObj) return '';
    return textObj[currentLanguage] || textObj.en || textObj.vi || '';
}

/**
 * Get services by category
 */
function getServicesByCategory(categoryId: string): Service[] {
    if (!servicesData || !servicesData.services) return [];
    return servicesData.services.filter(service => service.categoryId === categoryId);
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load services data
 */
async function loadServicesData(): Promise<ServicesData | null> {
    try {
        const [categories, services] = await Promise.all([
            serviceRepository.getAllCategories(),
            serviceRepository.getAllServices()
        ]);
        
        servicesData = {
            categories,
            services
        };
        return servicesData;
    } catch (error) {
        console.error('Error loading services data:', error);
        return null;
    }
}

// ========================================
// RENDERING - SERVICES TAB
// ========================================

/**
 * Render a single category card for Services tab
 */
function renderCategoryCard(
    category: ServiceCategory,
    index: number = 0,
    initialDisplayCount: number = 999
): string {
    const services = getServicesByCategory(category.id);
    const displayServices = services.slice(0, 4); // Show first 4 services
    const remainingCount = Math.max(0, services.length - 4);
    const iconName = getCategoryIcon(category.id);
    const categoryName = getLocalizedText(category.name);
    const isFeatured = category.id === 'value-packages';

    // Get category image for card view
    const categoryImage = category.image || 'assets/images/placeholder.jpg';
    const bgImageHTML = `<img src="${categoryImage}" alt="${categoryName}" class="category-bg-image">`;

    let servicesHTML = '';
    displayServices.forEach(service => {
        const serviceName = getLocalizedText(service.name);
        // Use slug if available, fallback to id
        const serviceSlug = service.slug || service.id;
        const serviceUrl = `service-detail.html?id=${serviceSlug}`;

        servicesHTML += `
                    <li class="service-item">
                        <a href="${serviceUrl}" class="service-link">
                            <span class="service-name">${serviceName}</span>
                            <span class="material-icons">arrow_forward</span>
                        </a>
                    </li>`;
    });

    const viewAllText = remainingCount > 0
        ? t('serviceMatrix.viewOther').replace('{{count}}', String(remainingCount))
        : t('serviceMatrix.viewAll');

    const featuredClass = isFeatured ? ' service-category-featured' : '';
    const hiddenClass = index >= initialDisplayCount ? ' service-category-hidden' : '';
    const featuredBadge = isFeatured
        ? `<span class="category-badge">${t('serviceMatrix.savingsPercent')}</span>`
        : '';

    return `
            <div class="service-category${featuredClass}${hiddenClass}">
                ${bgImageHTML}
                <div class="category-content-wrapper">
                    <div class="service-category-header">
                        <div class="category-icon">
                            <span class="material-icons">${iconName}</span>
                        </div>
                        <h3 class="category-title">${categoryName}</h3>
                        <p class="category-count">${services.length} ${t('serviceMatrix.servicesCount')}</p>
                        ${featuredBadge}
                    </div>
                    <ul class="service-list">
${servicesHTML}
                    </ul>
                    <a href="category.html?id=${category.id}" class="category-view-all">
                        ${viewAllText}
                        <span class="material-icons">arrow_forward</span>
                    </a>
                </div>
            </div>`;
}

/**
 * Render Services tab
 */
function renderServicesTab(): void {
    // Try multiple possible selectors for the grid container
    let servicesGrid = document.querySelector<HTMLElement>('.service-matrix .service-grid');

    // Fallback: check if we're in services.html page (services-tabs component)
    if (!servicesGrid) {
        servicesGrid = document.querySelector<HTMLElement>('#serviceCategoriesGrid .service-grid');
    }

    // Fallback: check for serviceCategoriesGrid itself
    if (!servicesGrid) {
        const container = document.getElementById('serviceCategoriesGrid');
        if (container) {
            // Create service-grid if it doesn't exist
            const gridDiv = document.createElement('div');
            gridDiv.className = 'service-grid';
            container.appendChild(gridDiv);
            servicesGrid = gridDiv;
            console.log('[Service Matrix] Created .service-grid inside #serviceCategoriesGrid');
        }
    }

    if (!servicesGrid || !servicesData || !servicesData.categories) {
        console.error('[Service Matrix] Cannot render services:', {
            gridFound: !!servicesGrid,
            dataLoaded: !!servicesData,
            categoriesFound: !!(servicesData && servicesData.categories)
        });
        return;
    }

    console.log('[Service Matrix] Rendering services tab...');

    const totalCategories = servicesData.categories.length;
    const initialDisplayCount = 8;

    let html = '';

    // Render all categories with conditional hiding
    servicesData.categories.forEach((category, index) => {
        html += renderCategoryCard(category, index, initialDisplayCount);
    });

    servicesGrid.innerHTML = html;

    // Add "View More" button if there are hidden categories
    if (totalCategories > initialDisplayCount) {
        const remainingCount = totalCategories - initialDisplayCount;
        const viewMoreBtn = document.querySelector<HTMLButtonElement>('.service-view-more-btn');

        if (!viewMoreBtn) {
            // Create button if it doesn't exist
            const btnHTML = `
                <div class="service-view-more-container">
                    <button class="service-view-more-btn" data-remaining="${remainingCount}">
                        <span class="btn-text">Xem Thêm ${remainingCount} Danh Mục</span>
                        <span class="material-icons">expand_more</span>
                    </button>
                </div>`;
            servicesGrid.insertAdjacentHTML('afterend', btnHTML);

            // Attach event listener
            const newBtn = document.querySelector<HTMLButtonElement>('.service-view-more-btn');
            if (newBtn) {
                newBtn.addEventListener('click', toggleViewMore);
            }
        } else {
            // Update button text
            const btnText = viewMoreBtn.querySelector('.btn-text');
            const btnIcon = viewMoreBtn.querySelector('.material-icons');
            if (btnText) btnText.textContent = `Xem Thêm ${remainingCount} Danh Mục`;
            if (btnIcon) btnIcon.textContent = 'expand_more';
            viewMoreBtn.classList.remove('expanded');
            const parent = viewMoreBtn.parentElement;
            if (parent) parent.style.display = 'flex';
        }
    } else {
        // Remove button if all categories fit in initial display
        const container = document.querySelector('.service-view-more-container');
        if (container) {
            container.remove();
        }
    }
}

/**
 * Toggle View More functionality
 */
function toggleViewMore(this: HTMLButtonElement): void {
    const btn = this;
    const hiddenCategories = document.querySelectorAll<HTMLElement>('.service-category-hidden');
    const icon = btn.querySelector<HTMLElement>('.material-icons');
    const text = btn.querySelector<HTMLElement>('.btn-text');
    const isExpanded = btn.classList.contains('expanded');

    if (isExpanded) {
        // Collapse - hide categories again
        hiddenCategories.forEach(cat => {
            cat.classList.remove('service-category-visible');
        });
        btn.classList.remove('expanded');
        const remainingCount = btn.dataset['remaining'];
        if (text) text.textContent = `Xem Thêm ${remainingCount} Danh Mục`;
        if (icon) icon.textContent = 'expand_more';

        // Smooth scroll to grid top
        const grid = document.querySelector('.service-grid');
        if (grid) {
            grid.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    } else {
        // Expand - show all categories
        hiddenCategories.forEach(cat => {
            cat.classList.add('service-category-visible');
        });
        btn.classList.add('expanded');
        if (text) text.textContent = 'Thu Gọn';
        if (icon) icon.textContent = 'expand_less';
    }
}

// ========================================
// RENDERING - PRICING TAB
// ========================================

/**
 * Render a single pricing category
 */
function renderPricingCategory(category: ServiceCategory): string {
    const services = getServicesByCategory(category.id);
    const displayServices = services.slice(0, 3); // Show first 3 services with prices
    const iconName = getCategoryIcon(category.id);
    const categoryName = getLocalizedText(category.name);
    const isFeatured = category.id === 'value-packages';

    let servicesHTML = '';
    displayServices.forEach(service => {
        const serviceName = getLocalizedText(service.name);
        const price = formatPrice(service.price);

        // For packages, show savings
        let priceHTML = `<span class="service-price">${price}`;
        // TODO: Add originalPrice field to Service interface
        // if (isFeatured && service.originalPrice && service.originalPrice > service.price) {
        //     const savings = service.originalPrice - service.price;
        //     priceHTML += ` <small class="save">${t('serviceMatrix.save')} ${savings} CAD</small>`;
        // }
        priceHTML += `</span>`;

        servicesHTML += `
                            <li class="pricing-item">
                                <div class="pricing-item-info">
                                    <span class="service-name">${serviceName}</span>
                                    ${priceHTML}
                                </div>
                                <div class="pricing-item-actions">
                                    <button class="btn-pricing-quick-view" data-service-id="${service.id}" title="Xem nhanh">
                                        <span class="material-icons">visibility</span>
                                    </button>
                                    <button class="btn-pricing-book" data-service-id="${service.id}">
                                        <span class="material-icons">calendar_month</span>
                                        <span>Đặt Lịch</span>
                                    </button>
                                </div>
                            </li>`;
    });

    const featuredClass = isFeatured ? ' featured' : '';

    return `
                    <div class="pricing-category${featuredClass}">
                        <h3 class="pricing-category-title">
                            <span class="material-icons">${iconName}</span>
                            ${categoryName}
                        </h3>
                        <ul class="pricing-list">
${servicesHTML}
                        </ul>
                    </div>`;
}

/**
 * Render Pricing tab
 */
function renderPricingTab(): void {
    // Try multiple possible selectors for pricing container
    let pricingCategories = document.querySelector<HTMLElement>('.service-matrix .pricing-categories');

    // Fallback: check if we're in services.html page (pricing tab)
    if (!pricingCategories) {
        pricingCategories = document.querySelector<HTMLElement>('#servicePricing .pricing-categories');
    }

    // Fallback: check for servicePricing itself
    if (!pricingCategories) {
        const container = document.getElementById('servicePricing');
        if (container) {
            // Create pricing-categories if it doesn't exist
            const pricingDiv = document.createElement('div');
            pricingDiv.className = 'pricing-categories';
            container.appendChild(pricingDiv);
            pricingCategories = pricingDiv;
            console.log('[Service Matrix] Created .pricing-categories inside #servicePricing');
        }
    }

    if (!pricingCategories || !servicesData || !servicesData.categories) {
        console.warn('[Service Matrix] Cannot render pricing:', {
            containerFound: !!pricingCategories,
            dataLoaded: !!servicesData,
            categoriesFound: !!(servicesData && servicesData.categories)
        });
        return;
    }

    console.log('[Service Matrix] Rendering pricing tab...');

    // Show only first 6 categories for pricing quick view
    const displayCategories = servicesData.categories.slice(0, 6);

    let html = '';
    displayCategories.forEach(category => {
        html += renderPricingCategory(category);
    });

    pricingCategories.innerHTML = html;

    // Add event listeners for pricing buttons
    setupPricingButtonListeners();
}

/**
 * Setup event listeners for pricing buttons
 */
function setupPricingButtonListeners(): void {
    // Quick view buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-pricing-quick-view').forEach(btn => {
        btn.addEventListener('click', function (this: HTMLButtonElement, e: Event) {
            e.stopPropagation();
            const serviceId = this.dataset['serviceId'];
            if (serviceId && typeof window.openServiceQuickView === 'function') {
                window.openServiceQuickView(serviceId);
            } else {
                console.warn('[Service Matrix] Quick view function not available');
            }
        });
    });

    // Book buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-pricing-book').forEach(btn => {
        btn.addEventListener('click', function (this: HTMLButtonElement, e: Event) {
            e.stopPropagation();
            const serviceId = this.dataset['serviceId'];
            if (serviceId && typeof window.openBookingModalWithService === 'function') {
                window.openBookingModalWithService(serviceId);
            } else {
                console.error('[Service Matrix] Booking modal function not found');
            }
        });
    });
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize Service Matrix
 */
async function init(): Promise<void> {
    // Get current language from i18n system
    updateLanguage();

    console.log(`[Service Matrix] Initializing with language: ${currentLanguage}`);

    // Load data
    const data = await loadServicesData();
    if (!data) {
        console.error('[Service Matrix] Failed to load services data');
        return;
    }

    // Wait for i18n to be ready before first render
    if (!checkI18nReady()) {
        console.log('[Service Matrix] Waiting for i18n to be ready...');

        // Listen for i18nReady event
        const onI18nReady = () => {
            console.log('[Service Matrix] i18n is now ready, rendering with translations...');
            i18nReady = true;
            updateLanguage();
            renderServicesTab();
            renderPricingTab();
            document.removeEventListener('i18nReady', onI18nReady);
        };

        document.addEventListener('i18nReady', onI18nReady);

        // Fallback: retry after delay
        setTimeout(() => {
            if (!i18nReady && checkI18nReady()) {
                console.log('[Service Matrix] i18n ready detected via timeout, re-rendering...');
                i18nReady = true;
                updateLanguage();
                renderServicesTab();
                renderPricingTab();
            }
        }, 500);

        // Initial render with fallback
        renderServicesTab();
        renderPricingTab();
    } else {
        // i18n already ready
        i18nReady = true;
        renderServicesTab();
        renderPricingTab();
    }

    console.log(`[Service Matrix] ✅ Initialized successfully with language: ${currentLanguage}`);
}

// ========================================
// EVENT LISTENERS
// ========================================

// Subscribe to language changes
if (window.i18n && window.i18n.subscribe) {
    window.i18n.subscribe(() => {
        console.log('[Service Matrix] Language changed via i18n, re-rendering...');
        updateLanguage();
        if (servicesData) {
            renderServicesTab();
            renderPricingTab();
        }
    });
}

// Fallback: Listen for custom languageChanged event
window.addEventListener('languageChanged', (event: Event) => {
    const customEvent = event as CustomEvent<{ language: Language }>;
    console.log('[Service Matrix] Language changed via event, re-rendering...');
    currentLanguage = customEvent.detail.language;
    if (servicesData) {
        renderServicesTab();
        renderPricingTab();
    }
});

// Auto-initialize when script loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ========================================
// GLOBAL FLAG
// ========================================

declare global {
    interface Window {
        serviceMatrixLoaded?: boolean;
        openServiceQuickView?: (serviceId: string) => void;
    }
}

window.serviceMatrixLoaded = true;

// ========================================
// EXPORTS
// ========================================

export {
    init,
    renderServicesTab,
    renderPricingTab
};
