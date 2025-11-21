/**
 * Service Detail Page Data Loader v2.0
 * Loads service data from services.json using URL parameter (?id=service-slug)
 * Populates window.serviceData and dispatches languageChanged event
 */

(function() {
    'use strict';
    
    // Extract service ID from URL parameter
    function getServiceIdFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        
        if (!id) {
            console.error('[Service Detail] No service ID found in URL parameter (?id=...)');
            return null;
        }
        
        return id;
    }
    
    // Update breadcrumb with service data
    function updateBreadcrumb(serviceData) {
        const lang = localStorage.getItem('language') || 'vi';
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
    
    // Load service data from JSON
    async function loadServiceData() {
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
            
            // Find service by slug or id
            const service = data.services.find(s => {
                const slug = s.slug || s.id;
                return slug === serviceId;
            });
            
            if (!service) {
                console.error(`[Service Detail] Service not found for ID: ${serviceId}`);
                return null;
            }
            
            // Find category info
            const category = data.categories.find(c => c.id === service.categoryId);
            
            // Combine service + category info
            return {
                ...service,
                category: category || { id: service.categoryId, name: { vi: '', en: '' } }
            };
            
        } catch (error) {
            console.error('[Service Detail] Error loading service data:', error);
            return null;
        }
    }
    
    // Initialize service detail page
    async function initServiceDetail() {
        console.log('[Service Detail] Initializing...');
        
        // Get UI elements
        const contentEl = document.getElementById('serviceContent');
        const errorEl = document.getElementById('serviceError');
        const breadcrumbNav = document.getElementById('breadcrumbNav');
        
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
        window.dispatchEvent(new CustomEvent('serviceDataLoaded', { detail: serviceData }));
        
        console.log('[Service Detail] Service data loaded:', {
            id: serviceData.id,
            slug: serviceData.slug,
            name: serviceData.name
        });
        
        // Update page title and meta
        const lang = localStorage.getItem('language') || 'vi';
        const serviceName = serviceData.name?.[lang] || serviceData.name?.vi || '';
        
        if (serviceName) {
            document.title = `${serviceName} | IVY Beauty & Spa`;
        }
        
        // Update meta description if available
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && serviceData.tagline?.[lang]) {
            metaDesc.setAttribute('content', serviceData.tagline[lang]);
        }
        
        // Update breadcrumb
        updateBreadcrumb(serviceData);
        
        // Show content
        if (contentEl) contentEl.style.display = 'block';
        
        // Trigger languageChanged event to render all components
        console.log('[Service Detail] Dispatching languageChanged event...');
        window.dispatchEvent(new Event('languageChanged'));
        
        // Listen for language changes
        window.addEventListener('languageChanged', () => {
            const currentLang = localStorage.getItem('language') || 'vi';
            const name = serviceData.name?.[currentLang] || serviceData.name?.vi || '';
            if (name) {
                document.title = `${name} | IVY Beauty & Spa`;
            }
            updateBreadcrumb(serviceData);
        });
        
        console.log('[Service Detail] Initialization complete');
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initServiceDetail);
    } else {
        initServiceDetail();
    }
})();
