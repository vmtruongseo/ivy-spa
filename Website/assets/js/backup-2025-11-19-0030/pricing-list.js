// pricing-list.js - Price List with Category Filter and Search
// Uses same data as booking-modal.js for consistency

// Prevent multiple initializations
if (typeof window.pricingListModule !== 'undefined') {
  console.log('[Pricing List] Already loaded, skipping re-initialization');
} else {

window.pricingListModule = true;

let pricingData = {
  locations: [],
  services: [],
  staff: [],
  categories: []
};

let selectedCategories = new Set(); // Changed from single to multiple
let searchTimeout = null;
let isPricingListInitialized = false;
let currentView = 'list'; // 'grid' or 'list' - default to list
let expandedCategories = new Set(); // Track which categories are expanded
let currentLanguage = 'vi'; // Track current language
let currentSortBy = 'name'; // Track current sort option

/**
 * Remove Vietnamese accents for search
 */
function removeVietnameseAccents(str) {
  if (!str) return '';
  
  // Normalize unicode
  str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Additional Vietnamese specific replacements
  const vietnameseMap = {
    'đ': 'd', 'Đ': 'D',
    'ð': 'd', 'Ð': 'D'
  };
  
  return str.replace(/[đĐðÐ]/g, char => vietnameseMap[char] || char).toLowerCase();
}

// Get current language
function getCurrentLanguage() {
  if (window.i18n && window.i18n.getLanguage) {
    return window.i18n.getLanguage();
  }
  return localStorage.getItem('selectedLanguage') || 'vi';
}

// Update language
function updateLanguage() {
  currentLanguage = getCurrentLanguage();
}

// Subscribe to language changes
if (typeof window !== 'undefined') {
  // Listen for i18n changes (preferred)
  if (window.i18n && window.i18n.subscribe) {
    window.i18n.subscribe(() => {
      console.log('[Pricing List] Language changed via i18n, re-rendering...');
      updateLanguage();
      if (isPricingListInitialized) {
        renderPricingList();
        updateCategoryButtons();
      }
    });
  }
  
  // Fallback: Listen for custom languageChanged event
  window.addEventListener('languageChanged', (event) => {
    console.log('[Pricing List] Language changed via event, re-rendering...');
    currentLanguage = event.detail.language;
    if (isPricingListInitialized) {
      renderPricingList();
      updateCategoryButtons();
    }
  });
}

// Currency formatting
const CURRENCY = 'CAD'; // Canadian Dollar
function formatPrice(price) {
  if (!price || price === 0) return currentLanguage === 'vi' ? 'Miễn phí' : 'Free';
  return `$${price.toLocaleString('en-CA')} ${CURRENCY}`;
}

// Load pricing data from JSON
async function loadPricingData() {
  try {
    const [locationsRes, servicesRes, staffRes] = await Promise.all([
      fetch('assets/data/locations.json'),
      fetch('assets/data/services.json'),
      fetch('assets/data/staff.json')
    ]);

    // Check if responses are OK
    if (!locationsRes.ok || !servicesRes.ok || !staffRes.ok) {
      throw new Error('Failed to fetch data files');
    }

    const locations = await locationsRes.json();
    const servicesData = await servicesRes.json();
    const staff = await staffRes.json();

    // Validate data - services.json has {categories: [], services: []} structure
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

// Initialize pricing list
async function initPricingList() {
  // Prevent double initialization
  if (isPricingListInitialized) {
    console.log('[Pricing List] ⚠️ Already initialized');
    return;
  }

  console.log('[Pricing List] 🎯 Initializing...');
  
  // Get current language
  updateLanguage();
  
  const loaded = await loadPricingData();
  if (!loaded) {
    console.error('[Pricing List] Failed to load pricing data');
    return;
  }

  isPricingListInitialized = true;

  // Set default view from localStorage or 'list'
  currentView = localStorage.getItem('pricingView') || 'list';
  updateViewButtons();

  // Set default sort from localStorage or 'name'
  currentSortBy = localStorage.getItem('pricingSortBy') || 'name';
  const sortSelect = document.getElementById('pricingSortSelect');
  if (sortSelect) sortSelect.value = currentSortBy;

  // Check if hash is #pricing for auto-expand
  const hash = window.location.hash.slice(1);
  const autoExpandAll = hash === 'pricing';

  // Load expanded state from localStorage
  const savedExpanded = localStorage.getItem('pricingExpandedCategories');
  if (autoExpandAll) {
    // Auto-expand all categories when hash is #pricing
    expandedCategories = new Set(pricingData.categories.map(c => c.id));
    console.log('[Pricing List] 🔓 Auto-expanding all categories via #pricing hash');
  } else if (savedExpanded) {
    expandedCategories = new Set(JSON.parse(savedExpanded));
  } else {
    // Default: expand all categories
    expandedCategories = new Set(pricingData.categories.map(c => c.id));
  }

  console.log('[Pricing List] ✅ Initialized successfully with language:', currentLanguage);

  // Render category filter
  renderCategoryFilter();

  // Render all services by default
  renderPricingServices(pricingData.services);

  // Setup search
  setupPricingSearch();

  console.log('✅ Pricing list initialized');
}

// Switch between grid and list view
function switchView(view) {
  currentView = view;
  localStorage.setItem('pricingView', view);
  updateViewButtons();
  
  // Re-render current services
  const currentServices = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
  renderPricingServices(currentServices);
}

// Update view toggle buttons
function updateViewButtons() {
  const gridBtn = document.getElementById('gridViewBtn');
  const listBtn = document.getElementById('listViewBtn');
  
  if (gridBtn && listBtn) {
    gridBtn.classList.toggle('active', currentView === 'grid');
    listBtn.classList.toggle('active', currentView === 'list');
  }
}

// Toggle category accordion
function toggleCategory(categoryId) {
  if (expandedCategories.has(categoryId)) {
    expandedCategories.delete(categoryId);
  } else {
    expandedCategories.add(categoryId);
  }
  
  // Save state to localStorage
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

// Expand all categories
function expandAllCategories() {
  expandedCategories = new Set(pricingData.categories.map(c => c.id));
  localStorage.setItem('pricingExpandedCategories', JSON.stringify([...expandedCategories]));
  
  // Re-render to update UI
  const currentServices = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
  renderPricingServices(currentServices);
}

// Collapse all categories
function collapseAllCategories() {
  expandedCategories.clear();
  localStorage.setItem('pricingExpandedCategories', JSON.stringify([]));
  
  // Re-render to update UI
  const currentServices = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
  renderPricingServices(currentServices);
}

// Render category filter buttons
function renderCategoryFilter() {
  const container = document.getElementById('pricingCategoryFilter');
  if (!container) return;

  let html = `
    <button 
      onclick="clearPricingFilter()" 
      class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${selectedCategories.size === 0 ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
    >
      <i class="material-icons text-base align-middle mr-1">apps</i>
      Tất Cả Dịch Vụ
    </button>
  `;

  pricingData.categories.forEach(cat => {
    const active = selectedCategories.has(cat.id);
    const name = cat.name?.vi || cat.name || cat.id;
    const icon = cat.icon || 'category';
    
    html += `
      <button 
        onclick="togglePricingCategory('${cat.id}')" 
        class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${active ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
      >
        <i class="material-icons text-base align-middle mr-1">${icon}</i>
        ${name}
      </button>
    `;
  });

  container.innerHTML = html;
}

// Toggle category filter (multi-select)
function togglePricingCategory(category) {
  if (selectedCategories.has(category)) {
    selectedCategories.delete(category);
  } else {
    selectedCategories.add(category);
    // Auto-expand the selected category
    expandedCategories.add(category);
  }
  
  renderCategoryFilter();
  
  // Filter services
  const filtered = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
    
  renderPricingServices(filtered);
}

// Clear category filter
function clearPricingFilter() {
  selectedCategories.clear();
  document.getElementById('pricingSearch').value = '';
  renderCategoryFilter();
  renderPricingServices(pricingData.services);
  hidePricingSearchResults();
}

// Render services in grid/table
function renderPricingServices(services) {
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
  if (countEl) countEl.textContent = services.length;

  // Sort services before grouping
  const sortedServices = sortPricingServicesLogic(services);

  // Group by categoryId
  const grouped = {};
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
    
    // Get category info from pricingData.categories
    const categoryInfo = pricingData.categories.find(c => c.id === categoryId);
    const categoryName = categoryInfo?.name?.vi || categoryId;
    const categoryIcon = categoryInfo?.icon || 'category';
    const isExpanded = expandedCategories.has(categoryId);

    html += `
      <div class="mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <!-- Category Header (Clickable) -->
        <button 
          onclick="toggleCategory('${categoryId}')"
          class="w-full flex items-center justify-between p-6 hover:bg-spa-highlight transition group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-spa-highlight group-hover:bg-white flex items-center justify-center transition">
              <i class="material-icons text-spa-primary text-2xl">${categoryIcon}</i>
            </div>
            <div class="text-left">
              <h2 class="text-2xl font-playfair font-bold text-spa-ink">${categoryName}</h2>
              ${categoryInfo?.description?.vi ? `
                <p class="text-sm text-gray-500 font-futura mt-1">${categoryInfo.description.vi}</p>
              ` : ''}
              <div class="text-xs text-spa-accent font-montserrat font-semibold mt-1">
                ${categoryServices.length} dịch vụ
              </div>
            </div>
          </div>
          
          <div class="flex items-center gap-3">
            <i id="category-icon-${categoryId}" class="material-icons text-3xl text-gray-400 group-hover:text-spa-primary transition">
              ${isExpanded ? 'expand_less' : 'expand_more'}
            </i>
          </div>
        </button>
        
        <!-- Category Content (Collapsible) -->
        <div 
          id="category-content-${categoryId}" 
          class="category-accordion-content ${!isExpanded ? 'collapsed' : ''}"
          style="max-height: ${isExpanded ? 'none' : '0'}; overflow: hidden; transition: max-height 0.3s ease;"
        >
          <div class="p-6 pt-0">
            <div class="${currentView === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}">
              ${categoryServices.map(service => currentView === 'grid' ? renderServiceCard(service) : renderServiceListItem(service)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Render individual service card (Grid View)
function renderServiceCard(service) {
  const price = formatPrice(service.price);
  const duration = service.duration ? `${service.duration} phút` : 'Tùy chọn';
  
  // Get localized name and description based on current language
  const lang = currentLanguage || 'vi';
  const serviceName = service.name?.[lang] || service.name?.vi || service.name || 'Dịch vụ';
  const serviceDesc = service.description?.[lang] || service.description?.vi || service.description || '';
  
  // Get sessions info if it's a package
  const sessionsInfo = service.sessionsIncluded && service.sessionsIncluded > 1 
    ? `${service.sessionsIncluded} buổi` 
    : null;
  
  // Session note for PMU services
  const sessionNote = service.sessionNote?.[lang] || service.sessionNote?.vi || null;
  
  // Check if service has image
  const hasImage = service.image && service.image.trim() !== '';
  const categoryIcon = getCategoryIcon(service.categoryId);
  
  return `
    <div class="bg-white rounded-xl shadow-sm hover:shadow-lg transition p-6 border border-gray-100">
      <!-- Service Image or Icon -->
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
            Nổi Bật
          </div>
        ` : ''}
        
        ${service.isFree ? `
          <div class="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-montserrat font-semibold">
            MIỄN PHÍ
          </div>
        ` : ''}
      </div>

      <!-- Service Info -->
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

        <!-- Price & Duration -->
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

        <!-- Book Button -->
        <div class="flex gap-2">
          <button 
            class="btn-quick-view flex-shrink-0 p-3 border border-spa-primary text-spa-primary hover:bg-spa-highlight rounded-lg transition"
            data-service-id="${service.id}"
            aria-label="${currentLanguage === 'vi' ? 'Xem nhanh' : 'Quick view'}"
            title="${currentLanguage === 'vi' ? 'Xem nhanh' : 'Quick view'}"
          >
            <i class="material-icons text-lg">visibility</i>
          </button>
          <button 
            onclick="openBookingModalForService('${service.id}')"
            class="flex-1 py-3 bg-spa-primary hover:bg-spa-accent text-white rounded-lg font-montserrat font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            <i class="material-icons text-lg">event_available</i>
            <span>${currentLanguage === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now'}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Render individual service item (List View)
function renderServiceListItem(service) {
  const price = formatPrice(service.price);
  const duration = service.duration ? `${service.duration} phút` : 'Tùy chọn';
  
  const serviceName = service.name?.vi || service.name || 'Dịch vụ';
  const serviceDesc = service.description?.vi || service.description || '';
  const categoryInfo = pricingData.categories.find(c => c.id === service.categoryId);
  const categoryIcon = categoryInfo?.icon || 'category';
  
  // Get sessions info
  const sessionsInfo = service.sessionsIncluded && service.sessionsIncluded > 1 
    ? `${service.sessionsIncluded} buổi` 
    : null;
  const sessionNote = service.sessionNote?.vi || null;
  
  // Check if service has image
  const hasImage = service.image && service.image.trim() !== '';
  
  return `
    <div class="list-view-item">
      <!-- Image or Icon -->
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

      <!-- Content -->
      <div class="list-view-content">
        <div class="flex items-start justify-between gap-4 mb-2">
          <h3 class="text-lg font-montserrat font-semibold text-spa-ink flex-1">
            ${serviceName}
            ${service.popular ? `
              <span class="ml-2 px-2 py-0.5 bg-spa-gold text-white text-xs rounded-full font-semibold">Nổi bật</span>
            ` : ''}
            ${service.isFree ? `
              <span class="ml-2 px-2 py-0.5 bg-green-500 text-white text-xs rounded-full font-semibold">Miễn phí</span>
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

      <!-- Duration/Sessions Column -->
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

      <!-- Price Column -->
      <div class="list-view-price">
        <div class="text-2xl font-montserrat font-bold text-spa-primary mb-2">${price}</div>
      </div>

      <!-- Action Column -->
      <div class="list-view-action">
        <div class="flex flex-col gap-2">
          <button 
            class="btn-quick-view px-4 py-2 border border-spa-primary text-spa-primary hover:bg-spa-highlight rounded-lg transition flex items-center justify-center gap-2 whitespace-nowrap"
            data-service-id="${service.id}"
            aria-label="${currentLanguage === 'vi' ? 'Xem nhanh' : 'Quick view'}"
          >
            <i class="material-icons text-base">visibility</i>
            <span class="text-sm font-montserrat font-medium">${currentLanguage === 'vi' ? 'Xem Nhanh' : 'Quick View'}</span>
          </button>
          <button 
            onclick="openBookingModalForService('${service.id}')"
            class="px-6 py-3 bg-spa-primary hover:bg-spa-accent text-white rounded-lg font-montserrat font-semibold text-sm transition whitespace-nowrap flex items-center gap-2"
          >
            <i class="material-icons text-base">event_available</i>
            <span>${currentLanguage === 'vi' ? 'Đặt Lịch' : 'Book Now'}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Get category icon
function getCategoryIcon(categoryId) {
  const categoryInfo = pricingData.categories.find(c => c.id === categoryId);
  return categoryInfo?.icon || 'category';
}

// Setup search functionality
function setupPricingSearch() {
  const searchInput = document.getElementById('pricingSearch');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();

    if (query.length === 0) {
      hidePricingSearchResults();
      return;
    }

    searchTimeout = setTimeout(() => {
      performPricingSearch(query);
    }, 300);
  });

  // Hide search results when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#pricingSearch') && !e.target.closest('#pricingSearchResults')) {
      hidePricingSearchResults();
    }
  });
}

// Perform search
function performPricingSearch(query) {
  const searchNormalized = removeVietnameseAccents(query);
  const lang = currentLanguage || 'vi';
  
  const results = pricingData.services.filter(service => {
    const serviceName = service.name?.[lang] || service.name?.vi || service.name || '';
    const serviceDesc = service.description?.[lang] || service.description?.vi || service.description || '';
    
    // Get category name
    const category = pricingData.categories.find(cat => cat.id === service.categoryId);
    const categoryName = category?.name?.[lang] || category?.name?.vi || '';
    
    // Remove accents from both search query and text for comparison
    const nameNormalized = removeVietnameseAccents(serviceName);
    const descNormalized = removeVietnameseAccents(serviceDesc);
    const categoryNormalized = removeVietnameseAccents(categoryName);
    
    return nameNormalized.includes(searchNormalized) || 
           descNormalized.includes(searchNormalized) || 
           categoryNormalized.includes(searchNormalized);
  });

  // Show results in main display instead of dropdown
  if (results.length > 0) {
    // Auto-expand categories of search results
    const categoryIds = new Set(results.map(s => s.categoryId));
    categoryIds.forEach(id => expandedCategories.add(id));
    
    // Render filtered results in main display
    renderPricingServices(results);
    hidePricingSearchResults();
  } else {
    // Show "no results" in dropdown
    showPricingSearchResults([], query);
  }
}

// Show search results dropdown
function showPricingSearchResults(results, query) {
  const container = document.getElementById('pricingSearchResults');
  if (!container) return;

  if (results.length === 0) {
    container.innerHTML = `
      <div class="p-6 text-center text-gray-500 font-futura">
        Không tìm thấy dịch vụ phù hợp với "<strong>${query}</strong>"
      </div>
    `;
    container.classList.remove('hidden');
    return;
  }

  let html = `<div class="p-3 space-y-1">`;
  
  results.forEach(service => {
    const price = service.price ? `${service.price.toLocaleString('vi-VN')}đ` : 'Liên hệ';
    
    html += `
      <button 
        onclick="selectPricingSearchResult('${service.id}')"
        class="w-full text-left px-4 py-3 rounded-lg hover:bg-spa-highlight transition group"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-spa-highlight group-hover:bg-white flex items-center justify-center flex-shrink-0">
            <i class="material-icons text-spa-primary">${getCategoryIcon(service.categoryId)}</i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-montserrat font-medium text-spa-ink truncate">${service.name}</div>
            <div class="text-sm text-gray-500 font-futura">${service.category}</div>
          </div>
          <div class="text-lg font-montserrat font-semibold text-spa-primary flex-shrink-0">
            ${price}
          </div>
        </div>
      </button>
    `;
  });
  
  html += `</div>`;
  
  container.innerHTML = html;
  container.classList.remove('hidden');
}

// Hide search results
function hidePricingSearchResults() {
  const container = document.getElementById('pricingSearchResults');
  if (container) {
    container.classList.add('hidden');
  }
}

// Select search result
function selectPricingSearchResult(serviceId) {
  hidePricingSearchResults();
  
  const service = pricingData.services.find(s => s.id === serviceId);
  if (!service) return;

  // Add category to selected filters and auto-expand
  selectedCategories.add(service.categoryId);
  expandedCategories.add(service.categoryId);
  
  // Re-render with this category
  renderCategoryFilter();
  const filtered = pricingData.services.filter(s => selectedCategories.has(s.categoryId));
  renderPricingServices(filtered);
  
  // Scroll to service card
  setTimeout(() => {
    const serviceCard = document.querySelector(`button[onclick*="${serviceId}"]`);
    if (serviceCard) {
      serviceCard.closest('.bg-white').scrollIntoView({ behavior: 'smooth', block: 'center' });
      serviceCard.closest('.bg-white').classList.add('ring-2', 'ring-spa-primary');
      setTimeout(() => {
        serviceCard.closest('.bg-white').classList.remove('ring-2', 'ring-spa-primary');
      }, 2000);
    }
  }, 100);
}

// Open booking modal with pre-selected service
function openBookingModalForService(serviceId) {
  const service = pricingData.services.find(s => s.id === serviceId);
  if (!service) {
    console.error('[Pricing List] Service not found:', serviceId);
    return;
  }
  
  console.log('[Pricing List] Opening booking modal with service:', service.name?.vi || service.name);
  
  // Check if global booking modal function is available
  if (typeof window.openBookingModalWithService === 'function') {
    // Use the global booking modal function from booking-modal.js
    window.openBookingModalWithService(serviceId);
  } else {
    console.warn('[Pricing List] Booking modal not loaded. Opening fallback...');
    alert(`Đặt lịch cho dịch vụ: ${service.name?.vi || service.name}\n\nVui lòng gọi: 1-800-IVY-SPA`);
  }
}

// Toggle category filter visibility (mobile/tablet)
function toggleCategoryFilter() {
  const filterWrapper = document.getElementById('pricingCategoryFilter');
  const toggleBtn = document.getElementById('toggleCategoryFilterBtn');
  
  if (!filterWrapper || !toggleBtn) return;
  
  filterWrapper.classList.toggle('hidden-mobile');
  toggleBtn.classList.toggle('active');
  
  // Update button text
  const isHidden = filterWrapper.classList.contains('hidden-mobile');
  const btnText = toggleBtn.querySelector('span');
  if (btnText) {
    btnText.textContent = isHidden ? 'Lọc' : 'Đóng';
  }
}

// Sticky controls scroll effect
function initStickyControls() {
  const stickyWrapper = document.getElementById('stickyControlsWrapper');
  if (!stickyWrapper) return;
  
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 200) {
      stickyWrapper.classList.add('scrolled');
    } else {
      stickyWrapper.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });
}

// Handle hash changes for auto-expand
window.addEventListener('hashchange', () => {
  const hash = window.location.hash.slice(1);
  if (hash === 'pricing' && isPricingListInitialized) {
    console.log('[Pricing List] 🔓 Hash changed to #pricing, auto-expanding all categories');
    expandAllCategories();
  }
});

// Sort pricing services
function sortPricingServicesLogic(services) {
  const lang = currentLanguage || 'vi';
  
  return [...services].sort((a, b) => {
    switch (currentSortBy) {
      case 'name':
        const nameA = (typeof a.name === 'object' ? (a.name[lang] || a.name.vi) : a.name || '').toLowerCase();
        const nameB = (typeof b.name === 'object' ? (b.name[lang] || b.name.vi) : b.name || '').toLowerCase();
        return nameA.localeCompare(nameB, lang);
      
      case 'price-low':
        const priceA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
        const priceB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
        return priceA - priceB;
      
      case 'price-high':
        const priceHighA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
        const priceHighB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
        return priceHighB - priceHighA;
      
      case 'popular':
        // Prioritize popular services and high prices
        const scoreA = (a.popular ? 1000 : 0) + (typeof a.price === 'number' ? a.price : (a.price?.from || 0));
        const scoreB = (b.popular ? 1000 : 0) + (typeof b.price === 'number' ? b.price : (b.price?.from || 0));
        return scoreB - scoreA;
      
      default:
        return 0;
    }
  });
}

// Handler for sort dropdown change
function sortPricingServicesHandler(sortBy) {
  currentSortBy = sortBy;
  localStorage.setItem('pricingSortBy', sortBy);
  
  // Re-render current services with new sort
  const currentServices = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
  renderPricingServices(currentServices);
}

// Sort pricing services
function sortPricingServicesLogic(services) {
  const lang = currentLanguage || 'vi';
  
  return [...services].sort((a, b) => {
    switch (currentSortBy) {
      case 'name':
        const nameA = (typeof a.name === 'object' ? (a.name[lang] || a.name.vi) : a.name || '').toLowerCase();
        const nameB = (typeof b.name === 'object' ? (b.name[lang] || b.name.vi) : b.name || '').toLowerCase();
        return nameA.localeCompare(nameB, lang);
      
      case 'price-low':
        const priceA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
        const priceB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
        return priceA - priceB;
      
      case 'price-high':
        const priceHighA = typeof a.price === 'number' ? a.price : (a.price?.from || 0);
        const priceHighB = typeof b.price === 'number' ? b.price : (b.price?.from || 0);
        return priceHighB - priceHighA;
      
      case 'popular':
        // Prioritize popular services and high prices
        const scoreA = (a.popular ? 1000 : 0) + (typeof a.price === 'number' ? a.price : (a.price?.from || 0));
        const scoreB = (b.popular ? 1000 : 0) + (typeof b.price === 'number' ? b.price : (b.price?.from || 0));
        return scoreB - scoreA;
      
      default:
        return 0;
    }
  });
}

// Handler for sort dropdown change
function sortPricingServicesHandler(sortBy) {
  currentSortBy = sortBy;
  localStorage.setItem('pricingSortBy', sortBy);
  
  // Re-render current services with new sort
  const currentServices = selectedCategories.size > 0
    ? pricingData.services.filter(s => selectedCategories.has(s.categoryId))
    : pricingData.services;
  renderPricingServices(currentServices);
}

// Export functions to window for onclick handlers
window.togglePricingCategory = togglePricingCategory;
window.clearPricingFilter = clearPricingFilter;
window.selectPricingSearchResult = selectPricingSearchResult;
window.openBookingModalForService = openBookingModalForService; // RENAMED to avoid conflict with booking-modal.js
window.switchView = switchView;
window.toggleCategory = toggleCategory;
window.expandAllCategories = expandAllCategories;
window.collapseAllCategories = collapseAllCategories;
window.toggleCategoryFilter = toggleCategoryFilter;
window.initPricingList = initPricingList;
window.sortPricingServices = sortPricingServicesHandler;

} // End of module check
// Initialize sticky controls when pricing list is initialized
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initStickyControls();
  }, 500);
});
