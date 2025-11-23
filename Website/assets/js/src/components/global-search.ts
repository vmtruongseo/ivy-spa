/**
 * Global Search Panel Component (TypeScript)
 * Handles search panel open/close and search functionality across the site
 * IVY Beauty & Spa
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Service, ServiceCategory, Language } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPES
// ========================================

interface SearchResult {
  name: string;
  category: string;
  url: string;
  icon: string;
  description: string;
  id: number;
  type: 'service' | 'product' | 'blog'; // Post type
  price?: number;
  duration?: number;
  brand?: string; // For products
  date?: string; // For blog posts
}

interface SearchChip {
  icon: string;
  query: {
    vi: string;
    en: string;
  };
}

interface ServicesData {
  categories: ServiceCategory[];
  services: Service[];
}

interface ProductsData {
  categories: any[];
  products: any[];
}

interface BlogData {
  posts: any[];
}

interface SearchPanelElements {
  searchPanel: HTMLElement | null;
  searchInput: HTMLInputElement | null;
  searchResultsContent: HTMLElement | null;
  closeSearchBtn: HTMLElement | null;
  searchOverlay: HTMLElement | null;
}

interface TranslationFallbacks {
  'search.placeholder': string;
  'search.recentSearches': string;
  'search.popularServices': string;
  'search.clearRecent': string;
  'search.noResults': string;
  'search.emptyHint': string;
  'search.foundResultsFor': string;
}

// ========================================
// STATE
// ========================================

let currentResults: SearchResult[] = [];
let selectedIndex = -1;
let _initialized = false;
let cachedServicesData: ServicesData | null = null;
let cachedProductsData: ProductsData | null = null;
let cachedBlogData: BlogData | null = null;

// Infinite scroll state
const RESULTS_PER_PAGE = 10; // Show 10 results initially
let currentPage = 1;
let isLoadingMore = false;

const elements: SearchPanelElements = {
  searchPanel: null,
  searchInput: null,
  searchResultsContent: null,
  closeSearchBtn: null,
  searchOverlay: null
};

let searchTimeout: number | undefined;

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Remove Vietnamese accents for search
 */
function removeVietnameseAccents(str: string): string {
  if (!str) return '';
  
  // Normalize unicode
  str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Additional Vietnamese specific replacements
  const vietnameseMap: Record<string, string> = {
    'đ': 'd', 'Đ': 'D',
    'ð': 'd', 'Ð': 'D'
  };
  
  return str.replace(/[đĐðÐ]/g, char => vietnameseMap[char] || char).toLowerCase();
}

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
  return window.i18n ? window.i18n.getLanguage() : 'vi';
}

/**
 * Translate with fallback
 */
function t(key: keyof TranslationFallbacks, vars: Record<string, any> = {}): string {
  if (window.i18n && typeof window.i18n.t === 'function') {
    const translation = window.i18n.t(key, vars);
    if (translation && translation !== key) {
      return translation;
    }
  }
  
  // Fallback translations
  const fallbacks: TranslationFallbacks = {
    'search.placeholder': 'Tìm kiếm dịch vụ, bài viết...',
    'search.recentSearches': 'Tìm Kiếm Gần Đây',
    'search.popularServices': 'Dịch Vụ Phổ Biến',
    'search.clearRecent': 'Xóa lịch sử',
    'search.noResults': 'Không tìm thấy kết quả',
    'search.emptyHint': 'Thử tìm kiếm với từ khóa khác',
    'search.foundResultsFor': `Tìm thấy ${vars['count'] || 0} kết quả cho "${vars['query'] || ''}"`
  };
  
  let result = fallbacks[key] || key;
  
  // Simple variable substitution
  Object.keys(vars).forEach(varKey => {
    result = result.replace(`{${varKey}}`, String(vars[varKey]));
  });
  
  return result;
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Lazy initialization helper
 */
function ensureInitialized(): boolean {
  if (_initialized) return true;
  
  elements.searchPanel = document.getElementById('global-search-panel');
  elements.searchInput = document.getElementById('search-input') as HTMLInputElement | null;
  elements.searchResultsContent = document.getElementById('search-results-content');
  elements.closeSearchBtn = document.querySelector('.search-close');
  elements.searchOverlay = document.querySelector('.search-overlay');

  if (!elements.searchPanel || !elements.searchInput) {
    console.warn('⚠️ Search panel elements not found yet');
    return false;
  }

  console.log('✅ Search panel lazy initialized');
  _initialized = true;
  hideAllSections();
  attachEventListeners();
  return true;
}

/**
 * Attach event listeners after init
 */
function attachEventListeners(): void {
  if (!_initialized || !elements.searchPanel || !elements.searchInput) return;

  // Close on ESC key
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && elements.searchPanel?.style.display === 'flex') {
      closeGlobalSearch();
    }
  });

  // Close on backdrop click
  if (elements.closeSearchBtn) {
    elements.closeSearchBtn.addEventListener('click', closeGlobalSearch);
  }

  // Close on overlay click
  if (elements.searchOverlay) {
    elements.searchOverlay.addEventListener('click', closeGlobalSearch);
  }

  // Initialize search chips
  initSearchChips();

  // Initialize recent searches
  initRecentSearches();

  // Search functionality with keyboard navigation
  elements.searchInput.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    if (searchTimeout !== undefined) {
      clearTimeout(searchTimeout);
    }
    
    const query = target.value.trim();
    selectedIndex = -1;

    if (query.length === 0) {
      hideAllSections();
      showSection('search-popular');
      const recentSection = document.querySelector('.search-recent');
      if (recentSection && hasRecentSearches()) {
        (recentSection as HTMLElement).style.display = 'block';
      }
      return;
    }

    if (query.length < 2) {
      return;
    }

    searchTimeout = window.setTimeout(() => {
      performSearch(query);
    }, 300);
  });

  // Keyboard navigation
  elements.searchInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (currentResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, currentResults.length - 1);
      updateSelectedResult();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, -1);
      updateSelectedResult();
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const selectedResult = currentResults[selectedIndex];
      if (selectedResult?.url && elements.searchInput) {
        saveRecentSearch(elements.searchInput.value);
        window.location.href = selectedResult.url;
      }
    }
  });

  // Subscribe to language changes
  if (window.i18n) {
    window.i18n.subscribe((newLang: Language) => {
      console.log('[Search Panel] Language changed to:', newLang);
      updateSearchPanelLanguage();
    });
    
    // Initial language update (i18n already loaded)
    updateSearchPanelLanguage();
  } else {
    // Wait for i18n to be ready
    const checkI18n = setInterval(() => {
      if (window.i18n) {
        clearInterval(checkI18n);
        console.log('[Search Panel] i18n now available, subscribing...');
        
        window.i18n.subscribe((newLang: Language) => {
          console.log('[Search Panel] Language changed to:', newLang);
          updateSearchPanelLanguage();
        });
        
        // Initial language update
        updateSearchPanelLanguage();
      }
    }, 100);
  }

  console.log('✅ Global search features initialized');
}

// ========================================
// SEARCH PANEL CONTROL
// ========================================

/**
 * Open global search panel
 */
function openGlobalSearch(): void {
  console.log('[Open Search] Called...');
  if (!ensureInitialized()) {
    console.error('❌ Cannot open search - panel not in DOM');
    return;
  }
  
  if (!elements.searchPanel || !elements.searchInput) return;
  
  elements.searchPanel.style.display = 'flex';
  setTimeout(() => {
    if (!elements.searchPanel || !elements.searchInput) return;
    elements.searchPanel.classList.add('active');
    elements.searchInput.focus();
    loadRecentSearches();
    showSection('search-popular');
  }, 10);
}

/**
 * Close global search panel
 */
function closeGlobalSearch(): void {
  if (!_initialized || !elements.searchPanel || !elements.searchInput) return;
  
  elements.searchPanel.classList.remove('active');
  setTimeout(() => {
    if (!elements.searchPanel || !elements.searchInput) return;
    elements.searchPanel.style.display = 'none';
    elements.searchInput.value = '';
    hideAllSections();
    currentResults = [];
    selectedIndex = -1;
  }, 300);
}

// ========================================
// UI SECTION MANAGEMENT
// ========================================

/**
 * Hide all search sections
 */
function hideAllSections(): void {
  const sections = [
    '.search-popular',
    '.search-recent',
    '.search-results-list',
    '.search-empty'
  ];
  
  sections.forEach(selector => {
    const section = document.querySelector(selector) as HTMLElement | null;
    if (section) {
      section.style.display = 'none';
    }
  });
}

/**
 * Show specific section
 */
function showSection(className: string): void {
  console.log('[Show Section] Attempting to show:', className);
  const section = document.querySelector(`.${className}`) as HTMLElement | null;
  if (section) {
    section.style.display = 'block';
    console.log('[Show Section] ✅ Showed section:', className);
  } else {
    console.warn('[Show Section] ⚠️ Section not found:', className);
  }
}

/**
 * Update all UI elements with i18n
 */
function updateSearchPanelLanguage(): void {
  console.log('[Search Panel] Updating language to:', getCurrentLanguage());
  
  // Update all elements with data-i18n-key attribute
  document.querySelectorAll('[data-i18n-key]').forEach(el => {
    const htmlElement = el as HTMLElement;
    const key = htmlElement.getAttribute('data-i18n-key');
    if (key) {
      htmlElement.textContent = t(key as keyof TranslationFallbacks);
    }
  });
  
  // Update input placeholder
  if (elements.searchInput) {
    const placeholderKey = elements.searchInput.getAttribute('data-i18n-placeholder');
    if (placeholderKey) {
      elements.searchInput.placeholder = t(placeholderKey as keyof TranslationFallbacks);
    }
  }
  
  // Re-render search chips with new language
  renderSearchChips();
}

// ========================================
// SEARCH CHIPS (POPULAR SEARCHES)
// ========================================

/**
 * Render search chips with bilingual support
 */
function renderSearchChips(): void {
  console.log('[Search Chips] renderSearchChips() called');
  const chipsContainer = document.getElementById('search-chips-container');
  if (!chipsContainer) {
    console.warn('[Search Chips] Container #search-chips-container not found!');
    return;
  }

  const lang = getCurrentLanguage();
  console.log('[Search Chips] Current language:', lang);
  
  // Bilingual search chips data
  const searchChips: SearchChip[] = [
    { icon: 'local_fire_department', query: { vi: 'trị mụn', en: 'acne treatment' } },
    { icon: 'auto_awesome', query: { vi: 'trẻ hóa da', en: 'skin rejuvenation' } },
    { icon: 'brush', query: { vi: 'phun môi', en: 'lip tattooing' } },
    { icon: 'visibility', query: { vi: 'nối mi', en: 'lash extensions' } },
    { icon: 'spa', query: { vi: 'massage', en: 'massage' } },
    { icon: 'face_retouching_natural', query: { vi: 'căng da', en: 'skin tightening' } }
  ];

  let html = '';
  searchChips.forEach(chip => {
    const query = chip.query[lang] || chip.query.vi;
    html += `
      <button type="button" class="search-chip" data-query="${query}">
        <span class="material-icons">${chip.icon}</span>
        ${query.charAt(0).toUpperCase() + query.slice(1)}
      </button>
    `;
  });

  chipsContainer.innerHTML = html;
  console.log('[Search Chips] Populated', searchChips.length, 'chips');

  // Re-attach click handlers
  const chips = chipsContainer.querySelectorAll('.search-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const htmlElement = chip as HTMLElement;
      const query = htmlElement.getAttribute('data-query');
      if (query && elements.searchInput) {
        elements.searchInput.value = query;
        performSearch(query);
      }
    });
  });
  console.log('[Search Chips] Attached click handlers to', chips.length, 'chips');
}

/**
 * Initialize search chips (popular suggestions)
 */
function initSearchChips(): void {
  renderSearchChips();
}

// ========================================
// RECENT SEARCHES
// ========================================

/**
 * Save search query to recent searches
 */
function saveRecentSearch(query: string): void {
  if (!query || query.length < 2) return;
  
  try {
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]') as string[];
    
    // Remove if already exists
    const filtered = recent.filter(q => q !== query);
    
    // Add to beginning
    filtered.unshift(query);
    
    // Keep only last 5
    const trimmed = filtered.slice(0, 5);
    
    localStorage.setItem('recentSearches', JSON.stringify(trimmed));
  } catch (e) {
    console.error('[Recent Searches] Failed to save:', e);
  }
}

/**
 * Load recent searches
 */
function loadRecentSearches(): void {
  const recentSection = document.querySelector('.search-recent') as HTMLElement | null;
  const recentList = document.getElementById('recent-searches-list');
  
  if (!recentSection || !recentList) return;
  
  try {
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]') as string[];
    
    if (recent.length === 0) {
      recentSection.style.display = 'none';
      return;
    }
    
    recentSection.style.display = 'block';
    
    let html = '';
    recent.forEach(query => {
      html += `
        <button type="button" class="recent-search-item" data-query="${query}">
          <span class="material-icons">history</span>
          ${query}
        </button>
      `;
    });
    
    recentList.innerHTML = html;
    
    // Attach click handlers
    const items = recentList.querySelectorAll('.recent-search-item');
    items.forEach(item => {
      item.addEventListener('click', () => {
        const htmlElement = item as HTMLElement;
        const query = htmlElement.getAttribute('data-query');
        if (query && elements.searchInput) {
          elements.searchInput.value = query;
          performSearch(query);
        }
      });
    });
  } catch (e) {
    console.error('[Recent Searches] Failed to load:', e);
  }
}

/**
 * Check if has recent searches
 */
function hasRecentSearches(): boolean {
  try {
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]') as string[];
    return recent.length > 0;
  } catch {
    return false;
  }
}

/**
 * Clear recent searches
 */
function clearRecentSearches(): void {
  try {
    localStorage.removeItem('recentSearches');
    loadRecentSearches();
  } catch (e) {
    console.error('[Recent Searches] Failed to clear:', e);
  }
}

/**
 * Initialize recent searches
 */
function initRecentSearches(): void {
  const clearBtn = document.getElementById('clear-recent-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearRecentSearches);
  }
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

/**
 * Load services data from Repository (with caching)
 */
async function loadServicesData(): Promise<ServicesData> {
  if (cachedServicesData) {
    return cachedServicesData;
  }

  try {
    // Use ServiceRepository to fetch data
    const services = await serviceRepository.getAllServices();
    const categories = await serviceRepository.getAllCategories();
    
    const data: ServicesData = {
      services,
      categories
    };
    
    cachedServicesData = data;
    console.log('[Search] Loaded services data:', data.services?.length, 'services');
    return data;
  } catch (error) {
    console.error('[Search] Error loading services data:', error);
    return { categories: [], services: [] };
  }
}

/**
 * Load products data from JSON (with caching)
 */
async function loadProductsData(): Promise<ProductsData> {
  if (cachedProductsData) {
    return cachedProductsData;
  }

  try {
    const baseUrl = window.BASE_URL || '';
    const response = await fetch(`${baseUrl}/assets/data/products.json`);
    if (!response.ok) {
      throw new Error(`Failed to load products: ${response.status}`);
    }
    const data: ProductsData = await response.json();
    cachedProductsData = data;
    console.log('[Search] Loaded products data:', data.products?.length, 'products');
    return data;
  } catch (error) {
    console.error('[Search] Error loading products.json:', error);
    return { categories: [], products: [] };
  }
}

/**
 * Load blog data from JSON (with caching)
 */
async function loadBlogData(): Promise<BlogData> {
  if (cachedBlogData) {
    return cachedBlogData;
  }

  try {
    const baseUrl = window.BASE_URL || '';
    const response = await fetch(`${baseUrl}/assets/data/blog.json`);
    if (!response.ok) {
      throw new Error(`Failed to load blog: ${response.status}`);
    }
    const data: BlogData = await response.json();
    cachedBlogData = data;
    console.log('[Search] Loaded blog data:', data.posts?.length, 'posts');
    return data;
  } catch (error) {
    console.error('[Search] Error loading blog.json:', error);
    return { posts: [] };
  }
}

/**
 * Get category icon by categoryId
 */
function getCategoryIcon(categoryId: string, categories: ServiceCategory[]): string {
  const category = categories.find(cat => cat.id === categoryId);
  return category?.icon || 'spa';
}

/**
 * Search services from services.json
 */
async function searchServices(query: string): Promise<SearchResult[]> {
  const queryNormalized = removeVietnameseAccents(query);
  const lang = getCurrentLanguage();
  
  // Load services data
  const data = await loadServicesData();
  const { categories = [], services = [] } = data;

  console.log('[Search] Searching in', services.length, 'services for query:', query);

  // Search in both languages across service name, category, description
  const results = services.filter(service => {
    const nameVi = removeVietnameseAccents(service.name?.vi || '');
    const nameEn = removeVietnameseAccents(service.name?.en || '');
    const descVi = removeVietnameseAccents(service.description?.vi || '');
    const descEn = removeVietnameseAccents(service.description?.en || '');
    
    // Get category name
    const category = categories.find(cat => cat.id === service.categoryId);
    const categoryVi = removeVietnameseAccents(category?.name?.vi || '');
    const categoryEn = removeVietnameseAccents(category?.name?.en || '');
    
    return nameVi.includes(queryNormalized) ||
           nameEn.includes(queryNormalized) ||
           categoryVi.includes(queryNormalized) ||
           categoryEn.includes(queryNormalized) ||
           descVi.includes(queryNormalized) ||
           descEn.includes(queryNormalized);
  }).map((service, index): SearchResult => {
    // Get category for this service
    const category = categories.find(cat => cat.id === service.categoryId);
    
    // Build dynamic service detail URL
    const serviceUrl = `service-detail.html?id=${service.id}`;
    
    return {
      name: service.name?.[lang] || service.name?.vi || 'Unknown Service',
      category: category?.name?.[lang] || category?.name?.vi || 'Services',
      url: serviceUrl,
      icon: getCategoryIcon(service.categoryId, categories),
      description: service.description?.[lang] || service.description?.vi || '',
      id: index,
      type: 'service',
      price: service.price,
      duration: service.duration
    };
  });

  console.log('[Search] Found', results.length, 'matching services');
  return results;
}

/**
 * Search products from products.json
 */
async function searchProducts(query: string): Promise<SearchResult[]> {
  const queryNormalized = removeVietnameseAccents(query);
  const lang = getCurrentLanguage();
  
  const data = await loadProductsData();
  const { categories = [], products = [] } = data;

  console.log('[Search] Searching in', products.length, 'products for query:', query);

  const results = products.filter((product: any) => {
    const nameVi = removeVietnameseAccents(product.name?.vi || '');
    const nameEn = removeVietnameseAccents(product.name?.en || '');
    const brand = removeVietnameseAccents(product.brand || '');
    const descVi = removeVietnameseAccents(product.description?.vi || '');
    const descEn = removeVietnameseAccents(product.description?.en || '');
    
    const category = categories.find((cat: any) => cat.id === product.category);
    const categoryVi = removeVietnameseAccents(category?.name?.vi || '');
    const categoryEn = removeVietnameseAccents(category?.name?.en || '');
    
    return nameVi.includes(queryNormalized) ||
           nameEn.includes(queryNormalized) ||
           brand.includes(queryNormalized) ||
           categoryVi.includes(queryNormalized) ||
           categoryEn.includes(queryNormalized) ||
           descVi.includes(queryNormalized) ||
           descEn.includes(queryNormalized);
  }).map((product: any, index: number): SearchResult => {
    const category = categories.find((cat: any) => cat.id === product.category);
    const productUrl = `product-detail.html?id=${product.id}`;
    
    return {
      name: product.name?.[lang] || product.name?.vi || 'Unknown Product',
      category: category?.name?.[lang] || category?.name?.vi || 'Products',
      url: productUrl,
      icon: category?.icon || 'shopping_bag',
      description: product.shortDescription?.[lang] || product.description?.[lang] || '',
      id: index,
      type: 'product',
      price: product.price,
      brand: product.brand
    };
  });

  console.log('[Search] Found', results.length, 'matching products');
  return results;
}

/**
 * Search blog posts from blog.json
 */
async function searchBlogPosts(query: string): Promise<SearchResult[]> {
  const queryNormalized = removeVietnameseAccents(query);
  const lang = getCurrentLanguage();
  
  const data = await loadBlogData();
  const { posts = [] } = data;

  console.log('[Search] Searching in', posts.length, 'blog posts for query:', query);

  const results = posts.filter((post: any) => {
    const titleVi = removeVietnameseAccents(post.title?.vi || '');
    const titleEn = removeVietnameseAccents(post.title?.en || '');
    const excerptVi = removeVietnameseAccents(post.excerpt?.vi || '');
    const excerptEn = removeVietnameseAccents(post.excerpt?.en || '');
    const tags = (post.tags || []).map((tag: string) => removeVietnameseAccents(tag)).join(' ');
    
    return titleVi.includes(queryNormalized) ||
           titleEn.includes(queryNormalized) ||
           excerptVi.includes(queryNormalized) ||
           excerptEn.includes(queryNormalized) ||
           tags.includes(queryNormalized);
  }).map((post: any, index: number): SearchResult => {
    const postUrl = `blog-detail.html?id=${post.id}`;
    
    return {
      name: post.title?.[lang] || post.title?.vi || 'Unknown Post',
      category: lang === 'vi' ? 'Blog' : 'Blog',
      url: postUrl,
      icon: 'article',
      description: post.excerpt?.[lang] || post.excerpt?.vi || '',
      id: index,
      type: 'blog',
      date: post.publishDate
    };
  });

  console.log('[Search] Found', results.length, 'matching blog posts');
  return results;
}

/**
 * Perform search
 */
async function performSearch(query: string): Promise<void> {
  console.log('[Perform Search] Query:', query);
  
  if (!elements.searchResultsContent) return;

  // Hide other sections
  hideAllSections();
  
  // Show loading
  elements.searchResultsContent.innerHTML = `
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-spa-primary"></div>
    </div>
  `;
  showSection('search-results-list');

  try {
    // Search all post types in parallel
    const [serviceResults, productResults, blogResults] = await Promise.all([
      searchServices(query),
      searchProducts(query),
      searchBlogPosts(query)
    ]);
    
    // Combine and sort results (services first, then products, then blog)
    const results = [...serviceResults, ...productResults, ...blogResults];
    console.log('[Perform Search] Found', results.length, 'total results (services:', serviceResults.length, ', products:', productResults.length, ', blog:', blogResults.length, ')');
    
    currentResults = results;
    currentPage = 1; // Reset to first page
    selectedIndex = -1;

    if (results.length === 0) {
      console.log('[Perform Search] No results, showing empty state');
      hideAllSections();
      
      const searchQueryText = document.getElementById('search-query-text');
      if (searchQueryText) searchQueryText.textContent = query;
      
      showSection('search-empty');
      return;
    }

    // Save to recent searches
    saveRecentSearch(query);

    // Display results
    console.log('[Perform Search] Displaying results...');
    displaySearchResults(results, query);
    showSection('search-results-list');
    
  } catch (error) {
    console.error('Search error:', error);
    elements.searchResultsContent.innerHTML = `
      <div class="text-center py-12 text-red-500">
        <i class="material-icons text-4xl mb-2">error_outline</i>
        <p>Có lỗi xảy ra khi tìm kiếm</p>
      </div>
    `;
  }
}

/**
 * Display search results with pagination
 */
function displaySearchResults(results: SearchResult[], query: string): void {
  if (!elements.searchResultsContent) return;

  // Show only first page
  const startIndex = (currentPage - 1) * RESULTS_PER_PAGE;
  const endIndex = startIndex + RESULTS_PER_PAGE;
  const paginatedResults = results.slice(0, endIndex); // Show from start to current end
  
  const hasMore = endIndex < results.length;
  const totalResults = results.length;

  const resultsText = t('search.foundResultsFor', { count: totalResults, query: query });

  let html = `
    <div class="mb-4 text-sm text-spa-ink/60 font-montserrat">
      ${resultsText} <span class="text-spa-primary font-semibold">(${paginatedResults.length}/${totalResults})</span>
    </div>
    <div id="searchResultsList">
  `;

  paginatedResults.forEach((result, index) => {
    // Type badge
    const typeBadge = result.type === 'service' 
      ? '<span class="text-xs px-2 py-0.5 rounded bg-spa-primary/10 text-spa-primary font-montserrat">Dịch Vụ</span>'
      : result.type === 'product'
      ? '<span class="text-xs px-2 py-0.5 rounded bg-spa-gold/10 text-spa-gold font-montserrat">Sản Phẩm</span>'
      : '<span class="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700 font-montserrat">Blog</span>';
    
    html += `
      <a href="${result.url}" class="search-result-item block group mb-2" data-index="${index}">
        <div class="flex items-start gap-4 p-4 rounded-lg hover:bg-spa-highlight transition-all">
          <div class="w-10 h-10 rounded-full bg-spa-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-spa-primary/20 transition-colors">
            <i class="material-icons text-spa-primary" style="font-size: 20px;">${result.icon}</i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <h4 class="font-montserrat font-semibold text-spa-ink group-hover:text-spa-primary transition-colors">
                ${highlightMatch(result.name, query)}
              </h4>
              ${typeBadge}
            </div>
            <p class="text-sm text-spa-ink/60 font-futura mt-1">${result.category}${result.brand ? ' • ' + result.brand : ''}</p>
            ${result.description ? `<p class="text-sm text-spa-ink/70 font-futura mt-1">${result.description}</p>` : ''}
          </div>
          <i class="material-icons text-spa-ink/30 group-hover:text-spa-primary group-hover:translate-x-1 transition-all">arrow_forward</i>
        </div>
      </a>
    `;
  });

  html += `</div>`; // Close searchResultsList

  // Add "Load More" button if there are more results
  if (hasMore) {
    html += `
      <div class="text-center py-4">
        <button id="loadMoreResults" class="ivy-btn ivy-btn-secondary" style="min-width: 200px;">
          <span>${getCurrentLanguage() === 'vi' ? 'Xem Thêm' : 'Load More'}</span>
          <i class="material-icons">expand_more</i>
        </button>
        <p class="text-xs text-spa-ink/50 mt-2 font-futura">
          ${getCurrentLanguage() === 'vi' 
            ? `Còn ${totalResults - paginatedResults.length} kết quả` 
            : `${totalResults - paginatedResults.length} more results`}
        </p>
      </div>
    `;
  }

  elements.searchResultsContent.innerHTML = html;

  // Add click tracking
  const resultItems = elements.searchResultsContent.querySelectorAll('.search-result-item');
  resultItems.forEach(item => {
    item.addEventListener('click', () => {
      saveRecentSearch(query);
      console.log('Search result clicked:', (item as HTMLAnchorElement).href);
    });
  });

  // Setup load more button
  if (hasMore) {
    const loadMoreBtn = document.getElementById('loadMoreResults');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => loadMoreResults(query));
    }
  }

  // Setup infinite scroll on results container
  setupInfiniteScroll(query);
}

/**
 * Load more results (for Load More button)
 */
function loadMoreResults(query: string): void {
  if (isLoadingMore) return;
  
  currentPage++;
  isLoadingMore = true;
  
  const loadMoreBtn = document.getElementById('loadMoreResults');
  if (loadMoreBtn) {
    loadMoreBtn.innerHTML = '<span>Đang tải...</span> <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-spa-primary"></div>';
  }

  // Simulate delay for better UX
  setTimeout(() => {
    displaySearchResults(currentResults, query);
    isLoadingMore = false;
  }, 300);
}

/**
 * Setup infinite scroll observer
 */
function setupInfiniteScroll(query: string): void {
  if (!elements.searchResultsContent) return;

  const lastResult = elements.searchResultsContent.querySelector('.search-result-item:last-of-type');
  if (!lastResult) return;

  // Create intersection observer
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !isLoadingMore) {
        const endIndex = currentPage * RESULTS_PER_PAGE;
        const hasMore = endIndex < currentResults.length;
        
        if (hasMore) {
          console.log('[Infinite Scroll] Loading more results...');
          loadMoreResults(query);
        }
      }
    });
  }, {
    root: elements.searchResultsContent,
    rootMargin: '100px', // Trigger 100px before reaching bottom
    threshold: 0.1
  });

  observer.observe(lastResult);
}

/**
 * Highlight matching text
 */
function highlightMatch(text: string, query: string): string {
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark class="bg-spa-primary/20 text-spa-primary">$1</mark>');
}

/**
 * Update selected result with keyboard
 */
function updateSelectedResult(): void {
  const items = document.querySelectorAll('.search-result-item');
  items.forEach((item, index) => {
    if (index === selectedIndex) {
      item.classList.add('selected');
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      item.classList.remove('selected');
    }
  });
}

// ========================================
// AUTO-INITIALIZATION
// ========================================

/**
 * Initialize when DOM is ready
 */
function init(): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureInitialized(); // Try to init, but don't fail if component not loaded yet
    });
  } else {
    ensureInitialized();
  }
}

init();

// ========================================
// WINDOW GLOBALS
// ========================================

window.openGlobalSearch = openGlobalSearch;
window.closeGlobalSearch = closeGlobalSearch;
window.reinitGlobalSearch = ensureInitialized;

// ========================================
// EXPORTS
// ========================================

export {
  openGlobalSearch,
  closeGlobalSearch,
  performSearch,
  searchServices,
  saveRecentSearch,
  clearRecentSearches
};
