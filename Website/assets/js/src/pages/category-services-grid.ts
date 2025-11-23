/**
 * Category Services Grid - Dynamic Loader
 * Loads services from services.json by category ID from URL
 * 
 * @module pages/category-services-grid
 * @version 2.0.0 (TypeScript)
 */

import type { Service, ServiceCategory, Language } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Category-to-filename mapping
 */
interface CategoryFilenameMap {
    [filename: string]: string;
}

/**
 * Category icon mapping
 */
interface CategoryIconMap {
    [categoryId: string]: string;
}

/**
 * Services data from JSON
 */
interface ServicesDataResponse {
    services: Service[];
    categories: ServiceCategory[];
}

// Extend Window interface
declare global {
    interface Window {
        viewServiceDetails?: (serviceId: string) => void;
        bookService?: (serviceId: string) => void;
    }
}

// ========================================
// STATE
// ========================================

let currentLanguage: Language = 'vi';
let currentCategoryId: string | null = null;
let servicesData: Service[] | null = null;
let categoriesData: ServiceCategory[] | null = null;

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get current language from localStorage
 */
function getCurrentLanguage(): Language {
    const stored = localStorage.getItem('ivy-language');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Get category ID from URL parameter or filename
 * @returns Category ID or null if not found
 */
function getCategoryIdFromURL(): string | null {
    // First try URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const paramCategory = urlParams.get('id');
    if (paramCategory) return paramCategory;
    
    // Fallback: detect from filename
    const pathname = window.location.pathname;
    const filename = pathname.split('/').pop()?.replace('.html', '') || '';
    
    // Map filename to category ID
    const filenameMap: CategoryFilenameMap = {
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
 * Get category by ID
 */
function getCategoryById(categoryId: string): ServiceCategory | null {
    if (!categoriesData) return null;
    return categoriesData.find(cat => cat.id === categoryId) || null;
}

/**
 * Get services by category
 */
function getServicesByCategory(categoryId: string): Service[] {
    if (!servicesData) return [];
    return servicesData.filter(service => service.categoryId === categoryId);
}

/**
 * Get icon for category
 */
function getCategoryIcon(categoryId: string): string {
    const icons: CategoryIconMap = {
        'professional-facials': 'spa',
        'medical-aesthetics': 'medical_services',
        'permanent-makeup': 'brush',
        'body-treatments': 'self_improvement',
        'eyelash-extensions': 'visibility',
        'advanced-skincare': 'biotech',
        'lashes': 'visibility',
        'pmu': 'brush',
        'massage': 'self_improvement',
        'facial': 'spa',
        'medical-treatment': 'medical_services',
        'advanced-treatment': 'biotech',
        'anti-aging': 'face_retouching_natural',
        'head-spa': 'spa',
        'body-treatment': 'self_improvement',
        'waxing': 'content_cut',
        'packages': 'card_giftcard'
    };
    return icons[categoryId] || 'spa';
}

/**
 * Format price display
 */
function formatPrice(price: number, isFree?: boolean): string {
    if (isFree) {
        return currentLanguage === 'vi' ? 'Miễn Phí' : 'Free';
    }
    return `$${price}`;
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load services data from Repository
 */
async function loadServicesData(): Promise<ServicesDataResponse | null> {
    try {
        // Use ServiceRepository to fetch data
        const services = await serviceRepository.getAllServices();
        const categories = await serviceRepository.getAllCategories();
        
        servicesData = services;
        categoriesData = categories;
        
        return {
            services: services,
            categories: categories
        };
    } catch (error) {
        console.error('Error loading services data:', error);
        return null;
    }
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Render category header
 */
function renderCategoryHeader(category: ServiceCategory | null): void {
    const badge = document.getElementById('categoryBadge');
    const badgeText = document.getElementById('categoryBadgeText');
    const title = document.getElementById('categoryTitle');
    const subtitle = document.getElementById('categorySubtitle');
    
    if (!category) return;
    
    // Update badge icon
    if (badge) {
        const icon = badge.querySelector('.material-icons');
        if (icon) {
            icon.textContent = getCategoryIcon(category.id);
        }
    }
    
    // Update badge text
    if (badgeText) {
        badgeText.textContent = category.name[currentLanguage] || category.name.vi;
    }
    
    // Update title
    if (title) {
        const servicesText = currentLanguage === 'vi' ? 'Dịch Vụ' : 'Services';
        const categoryName = category.name[currentLanguage] || category.name.vi;
        title.innerHTML = `${servicesText} <span class="title-highlight">${categoryName}</span>`;
    }
    
    // Update subtitle
    if (subtitle) {
        subtitle.textContent = category.description[currentLanguage] || category.description.vi;
    }
}

/**
 * Render service card HTML
 */
function renderServiceCard(service: Service): string {
    const category = getCategoryById(service.categoryId);
    const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
    const categoryIcon = getCategoryIcon(service.categoryId);
    
    const serviceName = service.name[currentLanguage] || service.name.vi;
    const serviceDesc = service.description?.[currentLanguage] || service.description?.vi || '';
    
    // Check if this is a best seller or premium service
    const isBestSeller = service.price >= 200 || service.featured;
    const isPremium = service.price >= 300;
    
    // Get image with fallback chain: service → category → icon → default
    const imageUrl = window.ImageFallback 
        ? window.ImageFallback.getServiceImage(service, category, 'card')
        : (service.image || 'assets/images/placeholder-service.jpg');
    
    const durationText = currentLanguage === 'vi' ? 'phút' : 'mins';
    const detailsText = currentLanguage === 'vi' ? 'Chi Tiết' : 'View Details';
    const bookText = currentLanguage === 'vi' ? 'Đặt Lịch' : 'Book Now';
    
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
                        <span>${service.duration} ${durationText}</span>
                    </div>
                    <div class="card-price">${formatPrice(service.price, service.isFree)}</div>
                </div>
                
                <div class="card-footer">
                    <button class="btn btn-outline btn-sm" onclick="if(window.viewServiceDetails) window.viewServiceDetails('${service.id}')">
                        <span class="material-icons">info</span>
                        <span>${detailsText}</span>
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="if(window.bookService) window.bookService('${service.id}')">
                        <span class="material-icons">event_available</span>
                        <span>${bookText}</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render services grid
 */
function renderServicesGrid(): void {
    const grid = document.getElementById('categoryServicesGrid');
    if (!grid || !currentCategoryId) return;
    
    const services = getServicesByCategory(currentCategoryId);
    
    if (services.length === 0) {
        const emptyMessage = currentLanguage === 'vi' 
            ? 'Không có dịch vụ nào trong danh mục này' 
            : 'No services available in this category';
        
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <span class="material-icons" style="font-size: 64px; color: var(--color-primary); opacity: 0.3;">inbox</span>
                <p style="margin-top: 16px; font-size: 18px; color: rgba(43, 44, 40, 0.6);">
                    ${emptyMessage}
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
 * Add touch listeners for mobile card interactions
 */
function addCardTouchListeners(): void {
    if (window.innerWidth <= 768) {
        const cards = document.querySelectorAll<HTMLElement>('.service-card');
        cards.forEach(card => {
            card.addEventListener('click', function(e: Event) {
                // Don't toggle if clicking a button or link
                const target = e.target as HTMLElement;
                if (target.closest('button') || target.closest('a')) {
                    return;
                }
                this.classList.toggle('show-description');
            });
        });
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize category services grid
 */
async function init(): Promise<void> {
    // Get current language
    currentLanguage = getCurrentLanguage();
    
    // Get category from URL
    currentCategoryId = getCategoryIdFromURL();
    
    if (!currentCategoryId) {
        console.warn('No category ID provided in URL');
        // Default to first category
        currentCategoryId = 'professional-facials';
    }
    
    // Load data
    await loadServicesData();
    
    // Render
    const category = getCategoryById(currentCategoryId);
    renderCategoryHeader(category);
    renderServicesGrid();
    
    // Listen for language changes
    document.addEventListener('language-changed', function(e: Event) {
        const customEvent = e as CustomEvent<{ language: Language }>;
        currentLanguage = customEvent.detail.language;
        
        if (currentCategoryId) {
            const category = getCategoryById(currentCategoryId);
            renderCategoryHeader(category);
            renderServicesGrid();
        }
    });
}

// ========================================
// GLOBAL FUNCTIONS
// ========================================

/**
 * Navigate to service detail page
 */
function viewServiceDetails(serviceId: string): void {
    window.location.href = `/service-detail.html?id=${serviceId}`;
}

/**
 * Open booking modal for service
 */
function bookService(serviceId: string): void {
    if (typeof window.openBookingModalWithService === 'function') {
        window.openBookingModalWithService(serviceId);
    } else {
        console.warn('Booking modal not available');
    }
}

// Expose to window
window.viewServiceDetails = viewServiceDetails;
window.bookService = bookService;

// ========================================
// AUTO-INITIALIZE
// ========================================

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for module usage
export {
    init,
    loadServicesData,
    renderServicesGrid,
    renderServiceCard,
    getCategoryIdFromURL,
    viewServiceDetails,
    bookService
};
