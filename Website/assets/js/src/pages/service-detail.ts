/**
 * Service Detail Page Data Loader
 * Loads service data from services.json using URL parameter (?id=service-slug)
 * Populates window.serviceData and dispatches languageChanged event
 * 
 * @module pages/service-detail
 * @version 2.0.0 (TypeScript)
 */

import type { Service, ServiceCategory, Language } from '@/types/global';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Extended service data with category information
 */
interface ServiceDetailData extends Service {
    category: ServiceCategory;
    tagline?: { vi: string; en: string }; // Optional tagline for meta description
}

// Extend Window interface for service data
declare global {
    interface Window {
        serviceData?: ServiceDetailData;
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Extract service ID from URL parameter
 * @returns Service ID/slug or null if not found
 */
function getServiceIdFromURL(): string | null {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    
    if (!id) {
        console.error('[Service Detail] No service ID found in URL parameter (?id=...)');
        return null;
    }
    
    return id;
}

/**
 * Get current language from localStorage
 * @returns Current language (vi or en)
 */
function getCurrentLanguage(): Language {
    const stored = localStorage.getItem('language');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Update breadcrumb navigation with service data
 * @param serviceData - Service data with category info
 */
function updateBreadcrumb(serviceData: ServiceDetailData): void {
    const lang = getCurrentLanguage();
    
    const breadcrumbNav = document.getElementById('breadcrumbNav');
    const breadcrumbCategory = document.getElementById('breadcrumbCategory');
    const breadcrumbService = document.getElementById('breadcrumbService');
    
    if (!breadcrumbNav || !breadcrumbCategory || !breadcrumbService) {
        return;
    }
    
    const categoryName = serviceData.category?.name?.[lang] || serviceData.category?.name?.vi || '';
    const serviceName = serviceData.name?.[lang] || serviceData.name?.vi || '';
    const categoryId = serviceData.category?.id || serviceData.categoryId || '';
    
    // Update category link
    breadcrumbCategory.innerHTML = `
        <a href="category.html?id=${categoryId}" class="breadcrumb-link">
            ${categoryName}
        </a>
    `;
    
    // Update service name
    breadcrumbService.textContent = serviceName;
    
    // Show breadcrumb
    breadcrumbNav.style.display = 'block';
}

/**
 * Update page title and meta description
 * @param serviceData - Service data
 */
function updatePageMeta(serviceData: ServiceDetailData): void {
    const lang = getCurrentLanguage();
    const serviceName = serviceData.name?.[lang] || serviceData.name?.vi || '';
    
    // Update page title
    if (serviceName) {
        document.title = `${serviceName} | IVY Beauty & Spa`;
    }
    
    // Update meta description if available
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && serviceData.tagline) {
        const taglineText = serviceData.tagline[lang];
        if (taglineText) {
            metaDesc.setAttribute('content', taglineText);
        }
    }
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load service data from services.json
 * @returns Service data with category info or null if not found
 */
async function loadServiceData(): Promise<ServiceDetailData | null> {
    try {
        const serviceId = getServiceIdFromURL();
        
        if (!serviceId) {
            return null;
        }
        
        // Determine correct path to services.json
        const isRootLevel = window.location.pathname.includes('/service-detail.html');
        const jsonPath = isRootLevel ? 'assets/data/services.json' : '../assets/data/services.json';
        
        // Load services.json
        const response = await fetch(jsonPath);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Validate data structure
        if (!data.services || !Array.isArray(data.services)) {
            throw new Error('Invalid services.json structure');
        }
        
        // Find service by slug or id
        const service = data.services.find((s: Service) => {
            const slug = s.slug || s.id;
            return slug === serviceId;
        });
        
        if (!service) {
            console.error(`[Service Detail] Service not found for ID: ${serviceId}`);
            return null;
        }
        
        // Find category info
        const category = data.categories?.find((c: ServiceCategory) => c.id === service.categoryId);
        
        // Combine service + category info
        return {
            ...service,
            category: category || { 
                id: service.categoryId, 
                name: { vi: '', en: '' },
                slug: '',
                description: { vi: '', en: '' },
                icon: ''
            }
        } as ServiceDetailData;
        
    } catch (error) {
        console.error('[Service Detail] Error loading service data:', error);
        return null;
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize service detail page
 * - Loads service data from JSON
 * - Updates window.serviceData
 * - Updates breadcrumb and page meta
 * - Dispatches events for components
 */
async function initServiceDetail(): Promise<void> {
    console.log('[Service Detail] Initializing...');
    
    // Get UI elements
    const contentEl = document.getElementById('serviceContent');
    const errorEl = document.getElementById('serviceError');
    const breadcrumbNav = document.getElementById('breadcrumbNav');
    
    // Hide all sections initially
    if (contentEl) contentEl.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';
    if (breadcrumbNav) breadcrumbNav.style.display = 'none';
    
    // Load service data
    const serviceData = await loadServiceData();
    
    if (!serviceData) {
        // Show error state
        if (errorEl) errorEl.style.display = 'block';
        console.error('[Service Detail] Failed to load service data');
        return;
    }
    
    // Populate window.serviceData for components to use
    window.serviceData = serviceData;
    
    // Dispatch event to notify components that data is ready
    window.dispatchEvent(new CustomEvent('serviceDataLoaded', { 
        detail: serviceData 
    }));
    
    console.log('[Service Detail] Service data loaded:', {
        id: serviceData.id,
        slug: serviceData.slug,
        name: serviceData.name
    });
    
    // Update page meta and breadcrumb
    updatePageMeta(serviceData);
    updateBreadcrumb(serviceData);
    
    // Show content
    if (contentEl) contentEl.style.display = 'block';
    
    // Trigger languageChanged event to render all components
    console.log('[Service Detail] Dispatching languageChanged event...');
    window.dispatchEvent(new Event('languageChanged'));
    
    // Listen for language changes
    window.addEventListener('languageChanged', () => {
        if (!window.serviceData) return;
        
        updatePageMeta(window.serviceData);
        updateBreadcrumb(window.serviceData);
    });
    
    console.log('[Service Detail] Initialization complete');
}

// ========================================
// AUTO-INITIALIZE
// ========================================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initServiceDetail);
} else {
    initServiceDetail();
}

// Export for module usage
export {
    initServiceDetail,
    loadServiceData,
    updateBreadcrumb,
    updatePageMeta,
    getServiceIdFromURL
};
