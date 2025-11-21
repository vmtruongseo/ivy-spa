/**
 * IVY SPA - Service Search & Filter System (TypeScript)
 * Advanced filtering, sorting, and search with Vietnamese accent support
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Service, ServiceCategory, Language } from '@/types/global';

// ========================================
// TYPES
// ========================================

interface FilterState {
  category: string;
  priceRange: string;
  searchQuery: string;
  sortBy: SortBy;
}

type ViewMode = 'card' | 'grid' | 'list';
type SortBy = 'name' | 'price-low' | 'price-high' | 'popular';

interface ServicesData {
  services: Service[];
  categories: ServiceCategory[];
}

interface TranslationFallbacks {
  [key: string]: string;
}

// ========================================
// STATE
// ========================================

let allServices: Service[] = [];
let allCategories: ServiceCategory[] = [];
let currentFilters: FilterState = {
  category: 'all',
  priceRange: 'all',
  searchQuery: '',
  sortBy: 'name'
};
let currentViewMode: ViewMode = 'card';
let currentPage: number = 1;
const itemsPerPage: number = 12;
let filteredServices: Service[] = [];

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
 * i18n helper with fallback
 */
function t(key: string, count?: number): string {
  let value = key;
  
  if (window.i18n && window.i18n.t) {
    value = window.i18n.t(key);
  } else {
    // Fallback translations
    const fallbacks: TranslationFallbacks = {
      'serviceFilter.allCategories': 'Tất cả danh mục',
      'serviceFilter.resultsCount': '{{count}} dịch vụ',
      'serviceFilter.noResults': 'Không tìm thấy dịch vụ',
      'serviceFilter.noResultsHint': 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm',
      'serviceFilter.resetFilters': 'Đặt lại bộ lọc',
      'serviceFilter.minutes': 'phút',
      'serviceFilter.loading': 'Đang tải dịch vụ...',
      'common.loading': 'Đang tải...'
    };
    value = fallbacks[key] || key;
  }
  
  // Replace {{count}} placeholder if count is provided
  if (count !== undefined) {
    value = value.replace('{{count}}', String(count));
  }
  
  return value;
}

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
  // Priority: i18n.getLanguage() > localStorage > default
  if (window.i18n && typeof window.i18n.getLanguage === 'function') {
    return window.i18n.getLanguage();
  }
  const stored = localStorage.getItem('ivy_language');
  return (stored === 'en' || stored === 'vi') ? stored : 'vi';
}

/**
 * Format price with i18n
 */
function formatPrice(price: number): string {
  if (!price || price === 0) {
    const lang = getCurrentLanguage();
    return lang === 'en' ? 'Free' : 'Miễn phí';
  }
  return `$${price.toLocaleString()}`;
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize search/filter system
 */
async function init(): Promise<void> {
  console.log('[Service Filter] Initializing...');
  
  try {
    // Load services data
    const response = await fetch('../assets/data/services.json');
    const data: ServicesData = await response.json();
    
    allServices = data.services || [];
    allCategories = data.categories || [];
    
    // Setup UI components
    setupSearchBox();
    setupFilters();
    setupSortOptions();
    setupViewModeToggle();
    
    // Setup language change listener
    setupLanguageListener();
    
    // Initial render
    renderResults();
    
    console.log('[Service Filter] ✅ Initialized with', allServices.length, 'services');
    
  } catch (error) {
    console.error('[Service Filter] Error:', error);
  }
}

/**
 * Setup language change listener
 */
function setupLanguageListener(): void {
  // Listen for i18n language changes
  if (window.i18n && window.i18n.subscribe) {
    window.i18n.subscribe(() => {
      console.log('[Service Filter] Language changed, re-rendering...');
      renderResults();
      updateCategoryDropdown();
    });
  }
  
  // Listen for custom languageChanged event
  window.addEventListener('languageChanged', (e) => {
    console.log('[Service Filter] Language changed event:', (e as CustomEvent).detail);
    renderResults();
    updateCategoryDropdown();
  });
}

/**
 * Update category dropdown with translated names
 */
function updateCategoryDropdown(): void {
  const categoryFilter = document.getElementById('categoryFilter') as HTMLSelectElement | null;
  if (!categoryFilter) return;
  
  const currentValue = categoryFilter.value;
  
  // Keep first option (All Categories)
  const firstOption = categoryFilter.options[0];
  categoryFilter.innerHTML = '';
  if (firstOption) {
    categoryFilter.appendChild(firstOption);
  }
  
  // Repopulate categories with current language
  const currentLang = getCurrentLanguage();
  allCategories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat.id;
    option.textContent = cat.name[currentLang] || cat.name.vi;
    categoryFilter.appendChild(option);
  });
  
  // Restore selection
  categoryFilter.value = currentValue;
}

// ========================================
// UI SETUP
// ========================================

/**
 * Setup search box
 */
function setupSearchBox(): void {
  const searchInput = document.getElementById('serviceSearchInput') as HTMLInputElement | null;
  if (!searchInput) return;
  
  let debounceTimer: number;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      const target = e.target as HTMLInputElement;
      currentFilters.searchQuery = target.value.toLowerCase().trim();
      renderResults();
    }, 300);
  });
}

/**
 * Setup filter controls
 */
function setupFilters(): void {
  // Category filter
  const categoryFilter = document.getElementById('categoryFilter') as HTMLSelectElement | null;
  if (categoryFilter) {
    renderCategoryOptions(categoryFilter);
    categoryFilter.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      currentFilters.category = target.value;
      renderResults();
      updateActiveFiltersCount();
    });
  }
  
  // Price range filter
  const priceFilter = document.getElementById('priceRangeFilter') as HTMLSelectElement | null;
  if (priceFilter) {
    priceFilter.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      currentFilters.priceRange = target.value;
      renderResults();
      updateActiveFiltersCount();
    });
  }
}

/**
 * Update active filters count
 */
function updateActiveFiltersCount(): void {
  let count = 0;
  if (currentFilters.category !== 'all') count++;
  if (currentFilters.priceRange !== 'all') count++;
  if (currentFilters.searchQuery) count++;
  
  const activeFiltersEl = document.getElementById('activeFiltersCount');
  if (activeFiltersEl) {
    const countEl = activeFiltersEl.querySelector('.count');
    if (countEl) countEl.textContent = String(count);
    activeFiltersEl.style.display = count > 0 ? 'flex' : 'none';
  }
}

/**
 * Setup sort options
 */
function setupSortOptions(): void {
  const sortSelect = document.getElementById('sortBySelect') as HTMLSelectElement | null;
  if (!sortSelect) return;
  
  sortSelect.addEventListener('change', (e) => {
    const target = e.target as HTMLSelectElement;
    currentFilters.sortBy = target.value as SortBy;
    renderResults();
  });
}

/**
 * Setup view mode toggle
 */
function setupViewModeToggle(): void {
  const viewModeButtons = document.querySelectorAll<HTMLElement>('.view-mode-btn');
  if (!viewModeButtons.length) return;
  
  viewModeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const viewMode = btn.dataset['view'] as ViewMode;
      if (viewMode === currentViewMode) return;
      
      // Update active state
      viewModeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update view mode
      currentViewMode = viewMode;
      
      // Update grid class
      const resultsGrid = document.getElementById('filterResults');
      if (resultsGrid) {
        resultsGrid.className = `filter-results-grid view-${viewMode}`;
      }
      
      // Re-render to apply view-specific styles
      renderResults();
    });
  });
  
  // Setup mobile tap-to-expand for card view
  setupCardViewTapToggle();
}

/**
 * Setup tap-to-expand toggle for card view on mobile
 */
function setupCardViewTapToggle(): void {
  const resultsGrid = document.getElementById('filterResults');
  if (!resultsGrid) return;
  
  resultsGrid.addEventListener('click', (e) => {
    // Only on mobile (<=768px) and in card view
    if (window.innerWidth > 768 || currentViewMode !== 'card') return;
    
    const target = e.target as HTMLElement;
    const card = target.closest('.service-filter-card');
    if (!card) return;
    
    // Don't toggle if clicking buttons or links
    if (target.closest('button, a')) return;
    
    // Toggle show-description class
    card.classList.toggle('show-description');
  });
}

/**
 * Render category options in filter dropdown
 */
function renderCategoryOptions(selectElement: HTMLSelectElement): void {
  const lang = getCurrentLanguage();
  
  selectElement.innerHTML = `
    <option value="all" data-icon="category">${t('serviceFilter.allCategories')}</option>
    ${allCategories.map(cat => `
      <option value="${cat.id}" data-icon="${cat.icon || 'spa'}">
        ${cat.name?.[lang] || cat.name?.vi || cat.name?.en || ''}
      </option>
    `).join('')}
  `;
  
  // Apply icon styling to select
  addIconToSelect(selectElement);
}

/**
 * Add visual icon indicator to select dropdown
 */
function addIconToSelect(selectElement: HTMLSelectElement): void {
  // Check if already wrapped
  if (selectElement.parentElement?.classList.contains('select-with-icon')) {
    return;
  }
  
  // Get current icon
  const selectedOption = selectElement.options[selectElement.selectedIndex];
  const iconName = selectedOption?.getAttribute('data-icon') || 'category';
  
  // Update label icon if it exists
  const labelIcon = selectElement.parentElement?.parentElement?.querySelector('.filter-label .material-icons');
  if (labelIcon) {
    labelIcon.textContent = iconName;
  }
  
  // Listen for changes to update icon
  selectElement.addEventListener('change', function() {
    const option = this.options[this.selectedIndex];
    const icon = option?.getAttribute('data-icon') || 'category';
    const label = this.parentElement?.parentElement?.querySelector('.filter-label .material-icons');
    if (label) {
      label.textContent = icon;
    }
  });
}

// ========================================
// FILTERING & SORTING
// ========================================

/**
 * Filter services based on current filters
 */
function filterServices(): Service[] {
  let filtered = [...allServices];
  
  // Search query filter
  if (currentFilters.searchQuery) {
    const query = removeVietnameseAccents(currentFilters.searchQuery);
    filtered = filtered.filter(service => {
      const lang = getCurrentLanguage();
      const name = service.name?.[lang] || service.name?.vi || '';
      const desc = service.description?.[lang] || service.description?.vi || '';
      
      // Get category name
      const category = allCategories.find(cat => cat.id === service.categoryId);
      const categoryName = category?.name?.[lang] || category?.name?.vi || '';
      
      // Remove accents from both search query and text for comparison
      const nameNormalized = removeVietnameseAccents(name);
      const descNormalized = removeVietnameseAccents(desc);
      const categoryNormalized = removeVietnameseAccents(categoryName);
      
      return nameNormalized.includes(query) || 
             descNormalized.includes(query) || 
             categoryNormalized.includes(query);
    });
  }
  
  // Category filter
  if (currentFilters.category !== 'all') {
    filtered = filtered.filter(service => 
      service.categoryId === currentFilters.category
    );
  }
  
  // Price range filter
  if (currentFilters.priceRange !== 'all') {
    filtered = filtered.filter(service => {
      const price = service.price || 0;
      switch (currentFilters.priceRange) {
        case 'under-200': return price < 200;
        case '200-500': return price >= 200 && price < 500;
        case '500-1000': return price >= 500 && price < 1000;
        case 'over-1000': return price >= 1000;
        default: return true;
      }
    });
  }
  
  return filtered;
}

/**
 * Sort filtered services
 */
function sortServices(services: Service[]): Service[] {
  const lang = getCurrentLanguage();
  
  return services.sort((a, b) => {
    switch (currentFilters.sortBy) {
      case 'name':
        const nameA = (a.name[lang] || a.name.vi || '').toLowerCase();
        const nameB = (b.name[lang] || b.name.vi || '').toLowerCase();
        return nameA.localeCompare(nameB);
      
      case 'price-low':
        return (a.price || 0) - (b.price || 0);
      
      case 'price-high':
        return (b.price || 0) - (a.price || 0);
      
      case 'popular':
        // Prioritize best sellers and featured
        const scoreA = (a.featured ? 100 : 0) + (a.price >= 200 ? 50 : 0);
        const scoreB = (b.featured ? 100 : 0) + (b.price >= 200 ? 50 : 0);
        return scoreB - scoreA;
      
      default:
        return 0;
    }
  });
}

// ========================================
// RENDERING
// ========================================

/**
 * Render filtered and sorted results
 */
function renderResults(): void {
  const resultsContainer = document.getElementById('filterResults');
  const resultCount = document.getElementById('resultCount');
  
  if (!resultsContainer) return;
  
  // Reset pagination when filters change
  currentPage = 1;
  
  // Filter and sort
  filteredServices = filterServices();
  filteredServices = sortServices(filteredServices);
  
  // Update count
  if (resultCount) {
    resultCount.textContent = t('serviceFilter.resultsCount', filteredServices.length);
  }
  
  // Render first page
  renderPage();
}

/**
 * Render current page of results
 */
function renderPage(): void {
  const resultsContainer = document.getElementById('filterResults');
  if (!resultsContainer) return;
  
  const startIndex = 0;
  const endIndex = currentPage * itemsPerPage;
  const paginated = filteredServices.slice(startIndex, endIndex);
  const hasMore = endIndex < filteredServices.length;
  
  // Render services
  if (filteredServices.length === 0) {
    resultsContainer.innerHTML = renderEmptyState();
  } else {
    const servicesHTML = paginated.map(service => 
      renderServiceCard(service)
    ).join('');
    
    const loadMoreHTML = hasMore ? `
      <div class="load-more-container">
        <button class="btn-load-more" id="loadMoreBtn">
          <span class="material-icons">expand_more</span>
          <span>Xem thêm (${filteredServices.length - endIndex} dịch vụ)</span>
        </button>
      </div>
    ` : '';
    
    resultsContainer.innerHTML = servicesHTML + loadMoreHTML;
    
    // Setup load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', loadMore);
    }
    
    // Add event listeners to booking buttons
    resultsContainer.querySelectorAll<HTMLElement>('.booking-trigger').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const serviceId = this.dataset['serviceId'];
        
        if (serviceId && window.openBookingModalWithService) {
          window.openBookingModalWithService(serviceId);
        } else {
          console.error('[Service Filter] openBookingModalWithService not found');
        }
      });
    });
  }
}

/**
 * Load more results
 */
function loadMore(): void {
  currentPage++;
  renderPage();
  
  // Smooth scroll to first new item
  setTimeout(() => {
    const cards = document.querySelectorAll('.service-filter-card');
    const firstNewCard = cards[(currentPage - 1) * itemsPerPage];
    if (firstNewCard) {
      firstNewCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, 100);
}

/**
 * Render empty state
 */
function renderEmptyState(): string {
  return `
    <div class="empty-state">
      <span class="material-icons">search_off</span>
      <h3>${t('serviceFilter.noResults')}</h3>
      <p>${t('serviceFilter.noResultsHint')}</p>
      <button class="btn btn-primary" onclick="window.serviceFilter.resetFilters()">
        ${t('serviceFilter.resetFilters')}
      </button>
    </div>
  `;
}

/**
 * Render service card
 */
function renderServiceCard(service: Service): string {
  const lang = getCurrentLanguage();
  const category = allCategories.find(cat => cat.id === service.categoryId);
  const categoryName = category?.name?.[lang] || category?.name?.vi || '';
  
  // Safe access to service properties
  const serviceName = service.name?.[lang] || service.name?.vi || service.name?.en || 'Unknown Service';
  const serviceDesc = service.description?.[lang] || service.description?.vi || service.description?.en || '';
  
  // Fallback hierarchy: service.image → category.image → placeholder with category icon
  let serviceImage = service.image;
  let useIconFallback = false;
  
  if (!serviceImage && category) {
    serviceImage = category.image;
  }
  
  if (!serviceImage) {
    useIconFallback = true;
    serviceImage = 'assets/images/placeholder.jpg';
  }
  
  // If using icon fallback, render Material Icon overlay
  const iconOverlay = (useIconFallback && category) ? `
    <div class="service-card-icon-overlay">
      <span class="material-icons">${category.icon || 'spa'}</span>
    </div>` : '';
  
  // Labels for buttons
  const labels = {
    detail: lang === 'vi' ? 'Chi Tiết' : 'Details',
    bookNow: lang === 'vi' ? 'Đặt Lịch' : 'Book Now',
    quickView: lang === 'vi' ? 'Xem Nhanh' : 'Quick View'
  };
  
  const categoryIconFallback = category?.icon || 'spa';
  const imageSection = `
    <div class="service-card-image">
      <img 
        src="${serviceImage}" 
        alt="${serviceName}" 
        ${useIconFallback ? 'class="placeholder-bg"' : ''}
        onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');"
      >
      <div class="hidden absolute inset-0 flex items-center justify-center bg-gradient-to-br from-spa-highlight to-white">
        <span class="material-icons text-6xl text-spa-primary">${categoryIconFallback}</span>
      </div>
      ${iconOverlay}
      ${service.price >= 200 ? '<div class="badge-bestseller">Best Seller</div>' : ''}
    </div>
  `;
  
  const contentSection = `
    <div class="service-card-content">
      <div class="service-card-category">${categoryName}</div>
      <h3 class="service-card-title">${serviceName}</h3>
      <p class="service-card-description">${serviceDesc}</p>
      <div class="service-card-meta">
        <span class="duration">
          <span class="material-icons">schedule</span>
          ${service.duration} ${t('serviceFilter.minutes')}
        </span>
        <span class="price">${formatPrice(service.price)}</span>
      </div>
      <div class="service-card-footer">
        <button class="btn-quick-view" data-service-id="${service.id}" aria-label="${labels.quickView}" title="${labels.quickView}">
          <span class="material-icons">visibility</span>
        </button>
        <a href="/service-detail.html?id=${service.id}" class="btn btn-secondary">
          <span class="material-icons">info</span>
          <span>${labels.detail}</span>
        </a>
        <button class="btn btn-primary booking-trigger" data-service-id="${service.id}">
          <span class="material-icons">calendar_month</span>
          <span>${labels.bookNow}</span>
        </button>
      </div>
    </div>
  `;
  
  return `
    <div class="service-filter-card">
      ${imageSection}
      ${contentSection}
    </div>
  `;
}

/**
 * Reset all filters
 */
function resetFilters(): void {
  currentFilters = {
    category: 'all',
    priceRange: 'all',
    searchQuery: '',
    sortBy: 'name'
  };
  
  // Reset UI
  const searchInput = document.getElementById('serviceSearchInput') as HTMLInputElement | null;
  const categoryFilter = document.getElementById('categoryFilter') as HTMLSelectElement | null;
  const priceFilter = document.getElementById('priceRangeFilter') as HTMLSelectElement | null;
  const sortSelect = document.getElementById('sortBySelect') as HTMLSelectElement | null;
  
  if (searchInput) searchInput.value = '';
  if (categoryFilter) categoryFilter.value = 'all';
  if (priceFilter) priceFilter.value = 'all';
  if (sortSelect) sortSelect.value = 'name';
  
  renderResults();
}

// ========================================
// WINDOW GLOBAL EXTENSIONS
// ========================================

declare global {
  interface Window {
    serviceFilter: {
      init: () => Promise<void>;
      resetFilters: () => void;
      getCurrentFilters: () => FilterState;
      getAllServices: () => Service[];
      getAllCategories: () => ServiceCategory[];
    };
  }
}

// ========================================
// EXPORTS & INITIALIZATION
// ========================================

// Expose public API
window.serviceFilter = {
  init,
  resetFilters,
  getCurrentFilters: () => currentFilters,
  getAllServices: () => allServices,
  getAllCategories: () => allCategories
};

// Export for ES6 modules
export {
  init,
  resetFilters,
  getCurrentLanguage,
  formatPrice,
  removeVietnameseAccents
};

export type {
  FilterState,
  ViewMode,
  SortBy
};

// Auto-initialize if DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
