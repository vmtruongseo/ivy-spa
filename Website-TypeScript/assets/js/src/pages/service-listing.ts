/**
 * Service Listing Page
 * Displays filtered services by category ID
 * 
 * @module pages/service-listing
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '@/types/global';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Service structure (from services.json)
 */
interface Service {
    id: string;
    categoryId: string;
    name: { vi: string; en: string };
    description: { vi: string; en: string };
    price: string | number | { display?: string | { vi: string; en: string }; from?: number; to?: number };
    duration?: number;
    image?: string;
    isFree?: boolean;
    isFirstTimeOnly?: boolean;
}

/**
 * Category structure
 */
interface Category {
    id: string;
    name: { vi: string; en: string };
    icon?: string;
    color?: string;
}

/**
 * Services data from JSON
 */
interface ServicesData {
    services: Service[];
    categories: Category[];
}

// ========================================
// MODULE STATE
// ========================================

let cachedServices: Service[] | null = null;
let cachedCategory: Category | null = null;

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
    const stored = localStorage.getItem('language');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Get service image URL
 */
function getServiceImage(serviceId: string): string {
    const imageMap: Record<string, string> = {
        'hydrafacial': '../assets/images/services/hydrafacial.jpg',
        'acne-treatment': '../assets/images/services/acne-treatment.jpg',
        'anti-aging': '../assets/images/services/anti-aging.jpg',
    };
    return imageMap[serviceId] || `../assets/images/services/${serviceId}.jpg`;
}

/**
 * Get service detail URL
 */
function getServiceUrl(serviceId: string): string {
    return `/service-detail.html?id=${serviceId}`;
}

/**
 * Format price with i18n support
 */
function formatPrice(price: Service['price'], isFree: boolean | undefined, lang: Language): string {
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
    
    // Handle string format (e.g., "$75-$95")
    if (typeof price === 'string' && price.includes('-')) {
        return price;
    }
    
    // Handle number format
    return `$${price}`;
}

/**
 * Handle image load errors - replace with category icon
 */
function handleImageError(img: HTMLImageElement): void {
    // Prevent infinite loop
    img.onerror = null;
    
    const container = img.parentElement;
    if (!container) return;
    
    const icon = container.getAttribute('data-icon') || 'spa';
    
    // Remove img and replace with icon
    container.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(10, 186, 181, 0.08) 0%, rgba(10, 186, 181, 0.03) 100%);">
            <span class="material-icons" style="font-size: 64px; color: var(--color-primary, #0ABAB5); opacity: 0.6;">${icon}</span>
        </div>
    `;
}

// Expose to global for inline onerror
declare global {
    interface Window {
        handleImageError?: (img: HTMLImageElement) => void;
    }
}
window.handleImageError = handleImageError;

// ========================================
// RENDERING
// ========================================

/**
 * Render services list
 */
function renderServices(services: Service[], category: Category): void {
    const container = document.getElementById('serviceGridContainer');
    if (!container) return;
    
    console.log('[Service Listing] renderServices called with', services.length, 'services');
    const lang = getCurrentLanguage();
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
    const bookingTriggers = container.querySelectorAll<HTMLButtonElement>('.booking-trigger');
    bookingTriggers.forEach(btn => {
        btn.addEventListener('click', function() {
            const serviceId = this.dataset['serviceId'];
            if (!serviceId) return;
            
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

// ========================================
// DATA LOADING
// ========================================

/**
 * Load services data from JSON
 */
async function loadServices(categoryId: string, container: HTMLElement): Promise<void> {
    try {
        const response = await fetch('../assets/data/services.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data: ServicesData = await response.json();
        const categories = data.categories || [];
        const services = data.services || [];
        
        const category = categories.find(cat => cat.id === categoryId);
        if (!category) {
            console.error('Category not found:', categoryId);
            const lang = getCurrentLanguage();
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
    } catch (err) {
        console.error('Failed to load services:', err);
        const lang = getCurrentLanguage();
        container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: rgba(43,44,40,0.6);">
                <p>${lang === 'vi' ? 'Không thể tải danh sách dịch vụ. Vui lòng thử lại sau.' : 'Failed to load services. Please try again.'}</p>
            </div>
        `;
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize service listing page
 */
function init(): void {
    const container = document.getElementById('serviceGridContainer');
    if (!container) return;
    
    // Get category ID from data attribute
    const categoryElement = document.querySelector<HTMLElement>('[data-category-id]');
    const categoryId = categoryElement?.dataset['categoryId'];
    
    if (!categoryId) {
        console.error('No category ID found');
        return;
    }
    
    // Initial load
    loadServices(categoryId, container);
    
    // Re-render on language change
    window.addEventListener('languageChanged', function() {
        console.log('[Service Listing] Language changed event received');
        if (cachedServices && cachedCategory) {
            console.log('[Service Listing] Re-rendering with cached data');
            renderServices(cachedServices, cachedCategory);
        } else {
            console.log('[Service Listing] No cache, reloading from server');
            loadServices(categoryId, container);
        }
    });
}

// Initialize IIFE-style
init();

// Export for module usage
export { init };
