/**
 * Pricing List with Category Filter and Search
 * Features: Multi-view (grid/list), category filtering, search, sorting, accordion
 * 
 * @module pages/pricing-list
 * @version 2.0.0 (TypeScript)
 */

import type { Service as BaseService, ServiceCategory, Language } from '@/types/global';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Extended Service interface with pricing-specific properties
 * Omit 'price' from BaseService to allow range pricing
 */
interface Service extends Omit<BaseService, 'price'> {
    popular?: boolean;
    isFree?: boolean;
    sessionsIncluded?: number;
    sessionNote?: { vi: string; en: string };
    price: number | { from: number; to?: number };
}

/**
 * Location data structure (minimal for pricing)
 */
interface Location {
    id: string;
    name: { vi: string; en: string };
}

/**
 * Staff member (minimal for pricing)
 */
interface StaffMember {
    id: string;
    name: string;
}

/**
 * Pricing data container
 */
interface PricingData {
    locations: Location[];
    services: Service[];
    staff: StaffMember[];
    categories: ServiceCategory[];
}

/**
 * View mode type
 */
type ViewMode = 'grid' | 'list';

/**
 * Sort options
 */
type SortBy = 'name' | 'price-low' | 'price-high' | 'popular';

// Extend Window interface
declare global {
    interface Window {
        pricingListModule?: boolean;
        togglePricingCategory?: (category: string) => void;
        clearPricingFilter?: () => void;
        selectPricingSearchResult?: (serviceId: string) => void;
        openBookingModalForService?: (serviceId: string) => void;
        switchView?: (view: ViewMode) => void;
        toggleCategory?: (categoryId: string) => void;
        expandAllCategories?: () => void;
        collapseAllCategories?: () => void;
        initPricingList?: () => Promise<void>;
        sortPricingServices?: (sortBy: SortBy) => void;
        openBookingModalWithService?: (serviceId: string | string[], locationId?: string) => void;
    }
}

// ========================================
// STATE
// ========================================

// Prevent multiple initializations
if (typeof window.pricingListModule !== 'undefined') {
    console.log('[Pricing List] Already loaded, skipping re-initialization');
} else {

window.pricingListModule = true;

let pricingData: PricingData = {
    locations: [],
    services: [],
    staff: [],
    categories: []
};

let selectedCategories: Set<string> = new Set();
let searchTimeout: number | null = null;
let isPricingListInitialized: boolean = false;
let currentView: ViewMode = 'list';
let expandedCategories: Set<string> = new Set();
let currentLanguage: Language = 'vi';
let currentSortBy: SortBy = 'name';

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Remove Vietnamese accents for search
 */
function removeVietnameseAccents(str: string): string {
    if (!str) return '';
    
    // Normalize unicode
    let normalized = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    // Additional Vietnamese specific replacements
    const vietnameseMap: Record<string, string> = {
        'đ': 'd', 'Đ': 'D',
        'ð': 'd', 'Ð': 'D'
    };
    
    return normalized.replace(/[đĐðÐ]/g, char => vietnameseMap[char] || char).toLowerCase();
}

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
    if (window.i18n && typeof window.i18n.getLanguage === 'function') {
        return window.i18n.getLanguage() as Language;
    }
    const stored = localStorage.getItem('selectedLanguage');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Update language
 */
function updateLanguage(): void {
    currentLanguage = getCurrentLanguage();
}

/**
 * Currency formatting (CAD)
 */
const CURRENCY = 'CAD';
function formatPrice(price: number | { from: number; to?: number } | undefined): string {
    if (!price || price === 0) {
        return currentLanguage === 'vi' ? 'Miễn phí' : 'Free';
    }
    
    if (typeof price === 'number') {
        return `$${price.toLocaleString('en-CA')} ${CURRENCY}`;
    }
    
    // Range pricing
    if (price.to) {
        return `$${price.from.toLocaleString('en-CA')} - $${price.to.toLocaleString('en-CA')} ${CURRENCY}`;
    }
    
    return `$${price.from.toLocaleString('en-CA')}+ ${CURRENCY}`;
}

/**
 * Get category icon
 */
function getCategoryIcon(categoryId: string): string {
    const categoryInfo = pricingData.categories.find(c => c.id === categoryId);
    return categoryInfo?.icon || 'category';
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load pricing data from JSON files
 */
async function loadPricingData(): Promise<boolean> {
    try {
        const [locationsRes, servicesRes, staffRes] = await Promise.all([
            fetch('assets/data/locations.json'),
            fetch('assets/data/services.json'),
            fetch('assets/data/staff.json')
        ]);

        if (!locationsRes.ok || !servicesRes.ok || !staffRes.ok) {
            throw new Error('Failed to fetch data files');
        }

        const locations = await locationsRes.json();
        const servicesData = await servicesRes.json();
        const staff = await staffRes.json();

        // Validate data structure
        pricingData.locations = Array.isArray(locations) ? locations : [];
        pricingData.services = Array.isArray(servicesData.services) ? servicesData.services : [];
        pricingData.categories = Array.isArray(servicesData.categories) ? servicesData.categories : [];
        pricingData.staff = Array.isArray(staff) ? staff : [];

        console.log('✅ Pricing data loaded:', {
            services: pricingData.services.length,
            categories: [...new Set(pricingData.services.map(s => s.categoryId))]
        });

        return true;
    } catch (error) {
        console.error('❌ Error loading pricing data:', error);
        return false;
    }
}

// ========================================
// CATEGORY MANAGEMENT
// ========================================

/**
 * Toggle category accordion
 */
function toggleCategory(categoryId: string): void {
    if (expandedCategories.has(categoryId)) {
        expandedCategories.delete(categoryId);
    } else {
        expandedCategories.add(categoryId);
    }
    
    // Save state
    localStorage.setItem('pricingExpandedCategories', JSON.stringify([...expandedCategories]));
    
    // Update UI
    const content = document.getElementById(`category-content-${categoryId}`);
    const icon = document.getElementById(`category-icon-${categoryId}`);
    
    if (content && icon) {
        if (expandedCategories.has(categoryId)) {
            content.style.maxHeight = content.scrollHeight + 'px';
            content.classList.remove('collapsed');
            icon.textContent = 'expand_less';
        } else {
            content.style.maxHeight = '0';
            content.classList.add('collapsed');
            icon.textContent = 'expand_more';
        }
    }
}

/**
 * Expand all categories
 */
function expandAllCategories(): void {
    expandedCategories = new Set(pricingData.categories.map(c => c.id));
    localStorage.setItem('pricingExpandedCategories', JSON.stringify([...expandedCategories]));
    
    const currentServices = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
    renderPricingServices(currentServices);
}

/**
 * Collapse all categories
 */
function collapseAllCategories(): void {
    expandedCategories.clear();
    localStorage.setItem('pricingExpandedCategories', JSON.stringify([]));
    
    const currentServices = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
    renderPricingServices(currentServices);
}

/**
 * Update category buttons
 */
function updateCategoryButtons(): void {
    renderCategoryFilter();
}

// ========================================
// FILTERING
// ========================================

/**
 * Render category filter buttons
 */
function renderCategoryFilter(): void {
    const container = document.getElementById('pricingCategoryFilter');
    if (!container) return;

    const allText = currentLanguage === 'vi' ? 'Tất Cả Dịch Vụ' : 'All Services';

    let html = `
        <button 
            onclick="if(window.clearPricingFilter) window.clearPricingFilter()" 
            class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${selectedCategories.size === 0 ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
        >
            <i class="material-icons text-base align-middle mr-1">apps</i>
            ${allText}
        </button>
    `;

    pricingData.categories.forEach(cat => {
        const active = selectedCategories.has(cat.id);
        const name = cat.name[currentLanguage] || cat.name.vi;
        const icon = cat.icon || 'category';
        
        html += `
            <button 
                onclick="if(window.togglePricingCategory) window.togglePricingCategory('${cat.id}')" 
                class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${active ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
            >
                <i class="material-icons text-base align-middle mr-1">${icon}</i>
                ${name}
            </button>
        `;
    });

    container.innerHTML = html;
}

/**
 * Toggle category filter (multi-select)
 */
function togglePricingCategory(category: string): void {
    if (selectedCategories.has(category)) {
        selectedCategories.delete(category);
    } else {
        selectedCategories.add(category);
        expandedCategories.add(category);
    }
    
    renderCategoryFilter();
    
    const filtered = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
        
    renderPricingServices(filtered);
}

/**
 * Clear category filter
 */
function clearPricingFilter(): void {
    selectedCategories.clear();
    const searchInput = document.getElementById('pricingSearch') as HTMLInputElement;
    if (searchInput) searchInput.value = '';
    renderCategoryFilter();
    renderPricingServices(pricingData.services);
    hidePricingSearchResults();
}

/**
 * Toggle category filter visibility (mobile)
 */
function toggleCategoryFilter(): void {
    const filterWrapper = document.getElementById('pricingCategoryFilter');
    const toggleBtn = document.getElementById('toggleCategoryFilterBtn');
    
    if (!filterWrapper || !toggleBtn) return;
    
    filterWrapper.classList.toggle('hidden-mobile');
    toggleBtn.classList.toggle('active');
    
    const isHidden = filterWrapper.classList.contains('hidden-mobile');
    const btnText = toggleBtn.querySelector('span');
    if (btnText) {
        btnText.textContent = isHidden 
            ? (currentLanguage === 'vi' ? 'Lọc' : 'Filter')
            : (currentLanguage === 'vi' ? 'Đóng' : 'Close');
    }
}

// ========================================
// SEARCH
// ========================================

/**
 * Setup search functionality
 */
function setupPricingSearch(): void {
    const searchInput = document.getElementById('pricingSearch') as HTMLInputElement;
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        if (searchTimeout !== null) {
            clearTimeout(searchTimeout);
        }
        
        const target = e.target as HTMLInputElement;
        const query = target.value.trim();

        if (query.length === 0) {
            hidePricingSearchResults();
            return;
        }

        searchTimeout = window.setTimeout(() => {
            performPricingSearch(query);
        }, 300);
    });

    // Hide search results when clicking outside
    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('#pricingSearch') && !target.closest('#pricingSearchResults')) {
            hidePricingSearchResults();
        }
    });
}

/**
 * Perform search
 */
function performPricingSearch(query: string): void {
    const searchNormalized = removeVietnameseAccents(query);
    
    const results = pricingData.services.filter(service => {
        const serviceName = service.name[currentLanguage] || service.name.vi;
        const serviceDesc = service.description?.[currentLanguage] || service.description?.vi || '';
        
        const category = pricingData.categories.find(cat => cat.id === service.categoryId);
        const categoryName = category?.name[currentLanguage] || category?.name.vi || '';
        
        const nameNormalized = removeVietnameseAccents(serviceName);
        const descNormalized = removeVietnameseAccents(serviceDesc);
        const categoryNormalized = removeVietnameseAccents(categoryName);
        
        return nameNormalized.includes(searchNormalized) || 
               descNormalized.includes(searchNormalized) || 
               categoryNormalized.includes(searchNormalized);
    });

    if (results.length > 0) {
        // Auto-expand categories of search results
        const categoryIds = new Set(results.map(s => s.categoryId));
        categoryIds.forEach(id => expandedCategories.add(id));
        
        renderPricingServices(results);
        hidePricingSearchResults();
    } else {
        showPricingSearchResults([], query);
    }
}

/**
 * Show search results dropdown
 */
function showPricingSearchResults(results: Service[], query: string): void {
    const container = document.getElementById('pricingSearchResults');
    if (!container) return;

    const noResultsText = currentLanguage === 'vi' 
        ? `Không tìm thấy dịch vụ phù hợp với "<strong>${query}</strong>"`
        : `No services found matching "<strong>${query}</strong>"`;

    if (results.length === 0) {
        container.innerHTML = `
            <div class="p-6 text-center text-gray-500 font-futura">
                ${noResultsText}
            </div>
        `;
        container.classList.remove('hidden');
        return;
    }

    let html = `<div class="p-3 space-y-1">`;
    
    results.forEach(service => {
        const priceValue = typeof service.price === 'number' ? service.price : (service.price?.from || 0);
        const priceText = priceValue > 0 ? `${priceValue.toLocaleString('vi-VN')}đ` : 'Liên hệ';
        const serviceName = service.name[currentLanguage] || service.name.vi;
        const categoryInfo = pricingData.categories.find(c => c.id === service.categoryId);
        const categoryName = categoryInfo?.name[currentLanguage] || categoryInfo?.name.vi || '';
        
        html += `
            <button 
                onclick="if(window.selectPricingSearchResult) window.selectPricingSearchResult('${service.id}')"
                class="w-full text-left px-4 py-3 rounded-lg hover:bg-spa-highlight transition group"
            >
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-spa-highlight group-hover:bg-white flex items-center justify-center flex-shrink-0">
                        <i class="material-icons text-spa-primary">${getCategoryIcon(service.categoryId)}</i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="font-montserrat font-medium text-spa-ink truncate">${serviceName}</div>
                        <div class="text-sm text-gray-500 font-futura">${categoryName}</div>
                    </div>
                    <div class="text-lg font-montserrat font-semibold text-spa-primary flex-shrink-0">
                        ${priceText}
                    </div>
                </div>
            </button>
        `;
    });
    
    html += `</div>`;
    
    container.innerHTML = html;
    container.classList.remove('hidden');
}

/**
 * Hide search results
 */
function hidePricingSearchResults(): void {
    const container = document.getElementById('pricingSearchResults');
    if (container) {
        container.classList.add('hidden');
    }
}

/**
 * Select search result
 */
function selectPricingSearchResult(serviceId: string): void {
    hidePricingSearchResults();
    
    const service = pricingData.services.find(s => s.id === serviceId);
    if (!service) return;

    selectedCategories.add(service.categoryId);
    expandedCategories.add(service.categoryId);
    
    renderCategoryFilter();
    const filtered = pricingData.services.filter(s => selectedCategories.has(s.categoryId));
    renderPricingServices(filtered);
    
    setTimeout(() => {
        const serviceCard = document.querySelector<HTMLElement>(`button[onclick*="${serviceId}"]`);
        if (serviceCard) {
            const cardContainer = serviceCard.closest<HTMLElement>('.bg-white');
            if (cardContainer) {
                cardContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
                cardContainer.classList.add('ring-2', 'ring-spa-primary');
                setTimeout(() => {
                    cardContainer.classList.remove('ring-2', 'ring-spa-primary');
                }, 2000);
            }
        }
    }, 100);
}

// ========================================
// SORTING
// ========================================

/**
 * Sort services logic
 */
function sortPricingServicesLogic(services: Service[]): Service[] {
    return [...services].sort((a, b) => {
        switch (currentSortBy) {
            case 'name': {
                const nameA = (a.name[currentLanguage] || a.name.vi).toLowerCase();
                const nameB = (b.name[currentLanguage] || b.name.vi).toLowerCase();
                return nameA.localeCompare(nameB, currentLanguage);
            }
            
            case 'price-low': {
                const priceA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
                const priceB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
                return priceA - priceB;
            }
            
            case 'price-high': {
                const priceA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
                const priceB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
                return priceB - priceA;
            }
            
            case 'popular': {
                const scoreA = (a.popular ? 1000 : 0) + (typeof a.price === 'number' ? a.price : (a.price?.from || 0));
                const scoreB = (b.popular ? 1000 : 0) + (typeof b.price === 'number' ? b.price : (b.price?.from || 0));
                return scoreB - scoreA;
            }
            
            default:
                return 0;
        }
    });
}

/**
 * Handler for sort dropdown change
 */
function sortPricingServicesHandler(sortBy: SortBy): void {
    currentSortBy = sortBy;
    localStorage.setItem('pricingSortBy', sortBy);
    
    const currentServices = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
    renderPricingServices(currentServices);
}

// ========================================
// VIEW MANAGEMENT
// ========================================

/**
 * Switch between grid and list view
 */
function switchView(view: ViewMode): void {
    currentView = view;
    localStorage.setItem('pricingView', view);
    updateViewButtons();
    
    const currentServices = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
    renderPricingServices(currentServices);
}

/**
 * Update view toggle buttons
 */
function updateViewButtons(): void {
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');
    
    if (gridBtn && listBtn) {
        gridBtn.classList.toggle('active', currentView === 'grid');
        listBtn.classList.toggle('active', currentView === 'list');
    }
}

// ========================================
// RENDERING
// ========================================

/**
 * Render services in grid/list view
 */
function renderPricingServices(services: Service[]): void {
    const container = document.getElementById('pricingServicesDisplay');
    const emptyState = document.getElementById('pricingEmptyState');
    
    if (!container) return;

    if (services.length === 0) {
        container.innerHTML = '';
        emptyState?.classList.remove('hidden');
        return;
    }

    emptyState?.classList.add('hidden');

    // Update service count
    const countEl = document.getElementById('serviceCount');
    if (countEl) countEl.textContent = services.length.toString();

    // Sort services
    const sortedServices = sortPricingServicesLogic(services);

    // Group by category
    const grouped: Record<string, Service[]> = {};
    sortedServices.forEach(service => {
        const catId = service.categoryId || 'other';
        if (!grouped[catId]) {
            grouped[catId] = [];
        }
        grouped[catId].push(service);
    });

    let html = '';
    Object.keys(grouped).forEach(categoryId => {
        const categoryServices = grouped[categoryId];
        if (!categoryServices) return; // Skip if undefined
        
        const categoryInfo = pricingData.categories.find(c => c.id === categoryId);
        const categoryName = categoryInfo?.name[currentLanguage] || categoryInfo?.name.vi || categoryId;
        const categoryIcon = categoryInfo?.icon || 'category';
        const categoryDesc = categoryInfo?.description?.[currentLanguage] || categoryInfo?.description?.vi || '';
        const isExpanded = expandedCategories.has(categoryId);

        const serviceCountText = currentLanguage === 'vi' ? 'dịch vụ' : 'services';

        html += `
            <div class="mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <button 
                    onclick="if(window.toggleCategory) window.toggleCategory('${categoryId}')"
                    class="w-full flex items-center justify-between p-6 hover:bg-spa-highlight transition group"
                >
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-spa-highlight group-hover:bg-white flex items-center justify-center transition">
                            <i class="material-icons text-spa-primary text-2xl">${categoryIcon}</i>
                        </div>
                        <div class="text-left">
                            <h2 class="text-2xl font-playfair font-bold text-spa-ink">${categoryName}</h2>
                            ${categoryDesc ? `
                                <p class="text-sm text-gray-500 font-futura mt-1">${categoryDesc}</p>
                            ` : ''}
                            <div class="text-xs text-spa-accent font-montserrat font-semibold mt-1">
                                ${categoryServices ? categoryServices.length : 0} ${serviceCountText}
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-3">
                        <i id="category-icon-${categoryId}" class="material-icons text-3xl text-gray-400 group-hover:text-spa-primary transition">
                            ${isExpanded ? 'expand_less' : 'expand_more'}
                        </i>
                    </div>
                </button>
                
                <div 
                    id="category-content-${categoryId}" 
                    class="category-accordion-content ${!isExpanded ? 'collapsed' : ''}"
                    style="max-height: ${isExpanded ? 'none' : '0'}; overflow: hidden; transition: max-height 0.3s ease;"
                >
                    <div class="p-6 pt-0">
                        <div class="${currentView === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}">
                            ${categoryServices ? categoryServices.map(service => 
                                currentView === 'grid' ? renderServiceCard(service) : renderServiceListItem(service)
                            ).join('') : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Render service card (Grid View)
 */
function renderServiceCard(service: Service): string {
    const price = formatPrice(service.price);
    const duration = service.duration ? `${service.duration} ${currentLanguage === 'vi' ? 'phút' : 'min'}` : 
                     (currentLanguage === 'vi' ? 'Tùy chọn' : 'Flexible');
    
    const serviceName = service.name[currentLanguage] || service.name.vi;
    const serviceDesc = service.description?.[currentLanguage] || service.description?.vi || '';
    
    const sessionsInfo = service.sessionsIncluded && service.sessionsIncluded > 1 
        ? `${service.sessionsIncluded} ${currentLanguage === 'vi' ? 'buổi' : 'sessions'}` 
        : null;
    
    const sessionNote = service.sessionNote?.[currentLanguage] || service.sessionNote?.vi || null;
    
    const hasImage = service.image && service.image.trim() !== '';
    const categoryIcon = getCategoryIcon(service.categoryId);
    
    const popularText = currentLanguage === 'vi' ? 'Nổi Bật' : 'Popular';
    const freeText = currentLanguage === 'vi' ? 'MIỄN PHÍ' : 'FREE';
    const quickViewText = currentLanguage === 'vi' ? 'Xem nhanh' : 'Quick view';
    const bookNowText = currentLanguage === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now';
    
    return `
        <div class="bg-white rounded-xl shadow-sm hover:shadow-lg transition p-6 border border-gray-100">
            <div class="mb-4 h-48 rounded-lg overflow-hidden bg-gradient-to-br from-spa-highlight to-white flex items-center justify-center relative">
                ${hasImage ? `
                    <img 
                        src="${service.image}" 
                        alt="${serviceName}"
                        class="service-image w-full h-full object-cover"
                        onerror="this.style.display='none'; this.closest('.overflow-hidden').querySelector('.service-icon-fallback').classList.remove('hidden');"
                    >
                    <div class="service-icon-fallback hidden absolute inset-0 flex items-center justify-center bg-gradient-to-br from-spa-highlight to-white">
                        <i class="material-icons text-6xl text-spa-primary">${categoryIcon}</i>
                    </div>
                ` : `
                    <i class="material-icons text-6xl text-spa-primary">${categoryIcon}</i>
                `}
                
                ${service.popular ? `
                    <div class="absolute top-2 right-2 bg-spa-gold text-white px-3 py-1 rounded-full text-xs font-montserrat font-semibold">
                        <i class="material-icons text-xs align-middle">star</i>
                        ${popularText}
                    </div>
                ` : ''}
                
                ${service.isFree ? `
                    <div class="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-montserrat font-semibold">
                        ${freeText}
                    </div>
                ` : ''}
            </div>

            <div class="space-y-3">
                <h3 class="text-lg font-montserrat font-semibold text-spa-ink leading-tight">
                    ${serviceName}
                </h3>
                
                ${serviceDesc ? `
                    <p class="text-sm text-gray-600 font-futura line-clamp-2">
                        ${serviceDesc}
                    </p>
                ` : ''}
                
                ${sessionNote ? `
                    <p class="text-xs text-spa-accent font-futura italic bg-spa-highlight px-2 py-1 rounded">
                        <i class="material-icons text-xs align-middle">info</i> ${sessionNote}
                    </p>
                ` : ''}

                <div class="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2 text-gray-600">
                            <i class="material-icons text-sm">schedule</i>
                            <span class="text-sm font-futura">${duration}</span>
                        </div>
                        ${sessionsInfo ? `
                            <div class="flex items-center gap-2 text-spa-accent">
                                <i class="material-icons text-sm">event_repeat</i>
                                <span class="text-sm font-montserrat font-semibold">${sessionsInfo}</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="text-right">
                        <div class="text-xl font-montserrat font-bold text-spa-primary">${price}</div>
                    </div>
                </div>

                <div class="flex gap-2">
                    <button 
                        class="btn-quick-view flex-shrink-0 p-3 border border-spa-primary text-spa-primary hover:bg-spa-highlight rounded-lg transition"
                        data-service-id="${service.id}"
                        aria-label="${quickViewText}"
                        title="${quickViewText}"
                    >
                        <i class="material-icons text-lg">visibility</i>
                    </button>
                    <button 
                        onclick="if(window.openBookingModalForService) window.openBookingModalForService('${service.id}')"
                        class="flex-1 py-3 bg-spa-primary hover:bg-spa-accent text-white rounded-lg font-montserrat font-semibold text-sm transition flex items-center justify-center gap-2"
                    >
                        <i class="material-icons text-lg">event_available</i>
                        <span>${bookNowText}</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render service list item (List View)
 */
function renderServiceListItem(service: Service): string {
    const price = formatPrice(service.price);
    const duration = service.duration ? `${service.duration} ${currentLanguage === 'vi' ? 'phút' : 'min'}` : 
                     (currentLanguage === 'vi' ? 'Tùy chọn' : 'Flexible');
    
    const serviceName = service.name[currentLanguage] || service.name.vi;
    const serviceDesc = service.description?.[currentLanguage] || service.description?.vi || '';
    const categoryIcon = getCategoryIcon(service.categoryId);
    
    const sessionsInfo = service.sessionsIncluded && service.sessionsIncluded > 1 
        ? `${service.sessionsIncluded} ${currentLanguage === 'vi' ? 'buổi' : 'sessions'}` 
        : null;
    const sessionNote = service.sessionNote?.[currentLanguage] || service.sessionNote?.vi || null;
    
    const hasImage = service.image && service.image.trim() !== '';
    
    const popularText = currentLanguage === 'vi' ? 'Nổi bật' : 'Popular';
    const freeText = currentLanguage === 'vi' ? 'Miễn phí' : 'Free';
    const quickViewText = currentLanguage === 'vi' ? 'Xem Nhanh' : 'Quick View';
    const bookText = currentLanguage === 'vi' ? 'Đặt Lịch' : 'Book Now';
    
    return `
        <div class="list-view-item">
            <div class="list-view-image">
                ${hasImage ? `
                    <img 
                        src="${service.image}" 
                        alt="${serviceName}"
                        class="w-full h-full object-cover rounded-lg"
                        onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');"
                    >
                    <div class="hidden w-full h-full bg-gradient-to-br from-spa-highlight to-white rounded-lg flex items-center justify-center">
                        <i class="material-icons text-4xl text-spa-primary">${categoryIcon}</i>
                    </div>
                ` : `
                    <div class="w-full h-full bg-gradient-to-br from-spa-highlight to-white rounded-lg flex items-center justify-center">
                        <i class="material-icons text-4xl text-spa-primary">${categoryIcon}</i>
                    </div>
                `}
            </div>

            <div class="list-view-content">
                <div class="flex items-start justify-between gap-4 mb-2">
                    <h3 class="text-lg font-montserrat font-semibold text-spa-ink flex-1">
                        ${serviceName}
                        ${service.popular ? `
                            <span class="ml-2 px-2 py-0.5 bg-spa-gold text-white text-xs rounded-full font-semibold">${popularText}</span>
                        ` : ''}
                        ${service.isFree ? `
                            <span class="ml-2 px-2 py-0.5 bg-green-500 text-white text-xs rounded-full font-semibold">${freeText}</span>
                        ` : ''}
                    </h3>
                </div>
                
                ${serviceDesc ? `
                    <p class="text-sm text-gray-600 font-futura mb-2 line-clamp-2">${serviceDesc}</p>
                ` : ''}
                
                ${sessionNote ? `
                    <p class="text-xs text-spa-accent font-futura italic">
                        <i class="material-icons text-xs align-middle">info</i> ${sessionNote}
                    </p>
                ` : ''}
            </div>

            <div class="list-view-duration">
                <div class="flex flex-col gap-2">
                    <div class="flex items-center gap-2 text-gray-700">
                        <i class="material-icons text-lg text-spa-accent">schedule</i>
                        <span class="text-sm font-montserrat font-medium">${duration}</span>
                    </div>
                    ${sessionsInfo ? `
                        <div class="flex items-center gap-2 text-spa-accent">
                            <i class="material-icons text-lg">event_repeat</i>
                            <span class="text-sm font-montserrat font-semibold">${sessionsInfo}</span>
                        </div>
                    ` : ''}
                </div>
            </div>

            <div class="list-view-price">
                <div class="text-2xl font-montserrat font-bold text-spa-primary mb-2">${price}</div>
            </div>

            <div class="list-view-action">
                <div class="flex flex-col gap-2">
                    <button 
                        class="btn-quick-view px-4 py-2 border border-spa-primary text-spa-primary hover:bg-spa-highlight rounded-lg transition flex items-center justify-center gap-2 whitespace-nowrap"
                        data-service-id="${service.id}"
                        aria-label="${quickViewText}"
                    >
                        <i class="material-icons text-base">visibility</i>
                        <span class="text-sm font-montserrat font-medium">${quickViewText}</span>
                    </button>
                    <button 
                        onclick="if(window.openBookingModalForService) window.openBookingModalForService('${service.id}')"
                        class="px-6 py-3 bg-spa-primary hover:bg-spa-accent text-white rounded-lg font-montserrat font-semibold text-sm transition whitespace-nowrap flex items-center gap-2"
                    >
                        <i class="material-icons text-base">event_available</i>
                        <span>${bookText}</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Open booking modal with pre-selected service
 */
function openBookingModalForService(serviceId: string): void {
    const service = pricingData.services.find(s => s.id === serviceId);
    if (!service) {
        console.error('[Pricing List] Service not found:', serviceId);
        return;
    }
    
    console.log('[Pricing List] Opening booking modal with service:', service.name.vi);
    
    if (typeof window.openBookingModalWithService === 'function') {
        window.openBookingModalWithService(serviceId);
    } else {
        console.warn('[Pricing List] Booking modal not loaded');
        const serviceName = service.name[currentLanguage] || service.name.vi;
        alert(`${currentLanguage === 'vi' ? 'Đặt lịch cho dịch vụ' : 'Book service'}: ${serviceName}\n\n${currentLanguage === 'vi' ? 'Vui lòng gọi' : 'Please call'}: 1-800-IVY-SPA`);
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize sticky controls scroll effect
 */
function initStickyControls(): void {
    const stickyWrapper = document.getElementById('stickyControlsWrapper');
    if (!stickyWrapper) return;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 200) {
            stickyWrapper.classList.add('scrolled');
        } else {
            stickyWrapper.classList.remove('scrolled');
        }
    });
}

/**
 * Initialize pricing list
 */
async function initPricingList(): Promise<void> {
    if (isPricingListInitialized) {
        console.log('[Pricing List] ⚠️ Already initialized');
        return;
    }

    console.log('[Pricing List] 🎯 Initializing...');
    
    updateLanguage();
    
    const loaded = await loadPricingData();
    if (!loaded) {
        console.error('[Pricing List] Failed to load pricing data');
        return;
    }

    isPricingListInitialized = true;

    // Set default view
    currentView = (localStorage.getItem('pricingView') as ViewMode) || 'list';
    updateViewButtons();

    // Set default sort
    currentSortBy = (localStorage.getItem('pricingSortBy') as SortBy) || 'name';
    const sortSelect = document.getElementById('pricingSortSelect') as HTMLSelectElement;
    if (sortSelect) sortSelect.value = currentSortBy;

    // Check hash for auto-expand
    const hash = window.location.hash.slice(1);
    const autoExpandAll = hash === 'pricing';

    const savedExpanded = localStorage.getItem('pricingExpandedCategories');
    if (autoExpandAll) {
        expandedCategories = new Set(pricingData.categories.map(c => c.id));
        console.log('[Pricing List] 🔓 Auto-expanding all categories via #pricing hash');
    } else if (savedExpanded) {
        expandedCategories = new Set(JSON.parse(savedExpanded));
    } else {
        expandedCategories = new Set(pricingData.categories.map(c => c.id));
    }

    console.log('[Pricing List] ✅ Initialized successfully with language:', currentLanguage);

    renderCategoryFilter();
    renderPricingServices(pricingData.services);
    setupPricingSearch();

    console.log('✅ Pricing list initialized');
}

// Subscribe to language changes
if (typeof window !== 'undefined') {
    if (window.i18n && typeof window.i18n.subscribe === 'function') {
        window.i18n.subscribe(() => {
            console.log('[Pricing List] Language changed via i18n');
            updateLanguage();
            if (isPricingListInitialized) {
                renderPricingList();
                updateCategoryButtons();
            }
        });
    }
    
    window.addEventListener('languageChanged', (event) => {
        const customEvent = event as CustomEvent<{ language: Language }>;
        console.log('[Pricing List] Language changed via event');
        currentLanguage = customEvent.detail.language;
        if (isPricingListInitialized) {
            renderPricingList();
            updateCategoryButtons();
        }
    });
}

/**
 * Re-render pricing list
 */
function renderPricingList(): void {
    const currentServices = selectedCategories.size > 0
        ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
        : pricingData.services;
    renderPricingServices(currentServices);
}

// Handle hash changes
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash === 'pricing' && isPricingListInitialized) {
        console.log('[Pricing List] 🔓 Hash changed to #pricing, auto-expanding all categories');
        expandAllCategories();
    }
});

// Export functions to window
window.togglePricingCategory = togglePricingCategory;
window.clearPricingFilter = clearPricingFilter;
window.selectPricingSearchResult = selectPricingSearchResult;
window.openBookingModalForService = openBookingModalForService;
window.switchView = switchView;
window.toggleCategory = toggleCategory;
window.expandAllCategories = expandAllCategories;
window.collapseAllCategories = collapseAllCategories;
window.toggleCategoryFilter = toggleCategoryFilter;
window.initPricingList = initPricingList;
window.sortPricingServices = sortPricingServicesHandler;

// Initialize sticky controls on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        initStickyControls();
    }, 500);
});

} // End of module check
