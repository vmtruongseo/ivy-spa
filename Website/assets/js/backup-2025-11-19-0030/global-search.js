// Global Search Panel Functionality
// Handles search panel open/close and search functionality across the site

(function() {
  'use strict';

  let currentResults = [];
  let selectedIndex = -1;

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

  // Helper: Get current language
  function getCurrentLanguage() {
    return window.i18n ? window.i18n.getLanguage() : 'vi';
  }

  // Helper: Translate with fallback
  function t(key, vars = {}) {
    if (window.i18n) {
      return window.i18n.t(key, vars);
    }
    // Fallback translations
    const fallbacks = {
      'search.placeholder': 'Tìm kiếm dịch vụ, bài viết...',
      'search.recentSearches': 'Tìm Kiếm Gần Đây',
      'search.popularServices': 'Dịch Vụ Phổ Biến',
      'search.clearRecent': 'Xóa lịch sử',
      'search.noResults': 'Không tìm thấy kết quả',
      'search.emptyHint': 'Thử tìm kiếm với từ khóa khác'
    };
    return fallbacks[key] || key;
  }

  // Update all UI elements with i18n
  function updateSearchPanelLanguage() {
    console.log('[Search Panel] Updating language to:', getCurrentLanguage());
    
    // Update all elements with data-i18n-key attribute
    document.querySelectorAll('[data-i18n-key]').forEach(el => {
      const key = el.getAttribute('data-i18n-key');
      el.textContent = t(key);
    });
    
    // Update input placeholder
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      const placeholderKey = searchInput.getAttribute('data-i18n-placeholder');
      if (placeholderKey) {
        searchInput.placeholder = t(placeholderKey);
      }
    }
    
    // Re-render search chips with new language
    renderSearchChips();
  }

  // Export functions IMMEDIATELY with lazy init wrapper
  let _initialized = false;
  let _searchPanel, _searchInput, _searchResultsContent, _closeSearchBtn, _searchOverlay;

  // Lazy init helper
  function ensureInitialized() {
    if (_initialized) return true;
    
    _searchPanel = document.getElementById('global-search-panel');
    _searchInput = document.getElementById('search-input');
    _searchResultsContent = document.getElementById('search-results-content');
    _closeSearchBtn = document.querySelector('.search-close');
    _searchOverlay = document.querySelector('.search-overlay');

    if (!_searchPanel || !_searchInput) {
      console.warn('⚠️ Search panel elements not found yet');
      return false;
    }

    console.log('✅ Search panel lazy initialized');
    _initialized = true;
    hideAllSections();
    attachEventListeners();
    return true;
  }

  // EXPORT functions immediately (before DOM ready)
  window.openGlobalSearch = function() {
    console.log('[Open Search] Called...');
    if (!ensureInitialized()) {
      console.error('❌ Cannot open search - panel not in DOM');
      return;
    }
    
    _searchPanel.style.display = 'flex';
    setTimeout(() => {
      _searchPanel.classList.add('active');
      _searchInput.focus();
      loadRecentSearches();
      showSection('search-popular');
    }, 10);
  };

  window.closeGlobalSearch = function() {
    if (!_initialized) return;
    
    _searchPanel.classList.remove('active');
    setTimeout(() => {
      _searchPanel.style.display = 'none';
      _searchInput.value = '';
      hideAllSections();
      currentResults = [];
      selectedIndex = -1;
    }, 300);
  };

  // Attach event listeners after init
  function attachEventListeners() {
    if (!_initialized) return;

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && _searchPanel.style.display === 'flex') {
        window.closeGlobalSearch();
      }
    });

    // Close on backdrop click
    if (_closeSearchBtn) {
      _closeSearchBtn.addEventListener('click', window.closeGlobalSearch);
    }

    // Close on overlay click
    if (_searchOverlay) {
      _searchOverlay.addEventListener('click', window.closeGlobalSearch);
    }

    // Initialize search chips
    initSearchChips();

    // Initialize recent searches
    initRecentSearches();

    // Search functionality with keyboard navigation
    if (_searchInput) {
      let searchTimeout;

      _searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        selectedIndex = -1;

        if (query.length === 0) {
          hideAllSections();
          showSection('search-popular');
          const recentSection = document.querySelector('.search-recent');
          if (recentSection && hasRecentSearches()) {
            recentSection.style.display = 'block';
          }
          return;
        }

        if (query.length < 2) {
          return;
        }

        searchTimeout = setTimeout(() => {
          performSearch(query);
        }, 300);
      });

      // Keyboard navigation
      _searchInput.addEventListener('keydown', (e) => {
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
          if (selectedResult && selectedResult.url) {
            saveRecentSearch(_searchInput.value);
            window.location.href = selectedResult.url;
          }
        }
      });
    }

    // Subscribe to language changes
    if (window.i18n) {
      window.i18n.subscribe((newLang) => {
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
          
          window.i18n.subscribe((newLang) => {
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

  /**
   * Render search chips with bilingual support
   */
  function renderSearchChips() {
    console.log('[Search Chips] renderSearchChips() called');
    const chipsContainer = document.getElementById('search-chips-container');
    if (!chipsContainer) {
      console.warn('[Search Chips] Container #search-chips-container not found!');
      return;
    }

    const lang = getCurrentLanguage();
    console.log('[Search Chips] Current language:', lang);
    
    // Bilingual search chips data
    const searchChips = [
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
        const query = chip.getAttribute('data-query');
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
          searchInput.value = query;
          performSearch(query);
        }
      });
    });
    console.log('[Search Chips] Attached click handlers to', chips.length, 'chips');
  }

  /**
   * Initialize search chips (popular suggestions)
   */
  function initSearchChips() {
    renderSearchChips();
  }

  /**
   * Initialize recent searches
   */
  function initRecentSearches() {
    const clearBtn = document.querySelector('.search-clear-recent');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        localStorage.removeItem('ivyRecentSearches');
        const recentSection = document.querySelector('.search-recent');
        if (recentSection) {
          recentSection.style.display = 'none';
        }
      });
    }
  }

  /**
   * Load recent searches from localStorage
   */
  function loadRecentSearches() {
    const recent = getRecentSearches();
    if (recent.length === 0) return;

    const recentContainer = document.getElementById('recent-searches');
    const recentSection = document.querySelector('.search-recent');
    
    if (!recentContainer || !recentSection) return;

    let html = '';
    recent.forEach(query => {
      html += `
        <button class="search-list-item recent-search-item" data-query="${query}">
          <i class="material-icons">history</i>
          <span>${query}</span>
        </button>
      `;
    });

    recentContainer.innerHTML = html;
    recentSection.style.display = 'block';

    // Add click handlers
    const recentItems = recentContainer.querySelectorAll('.recent-search-item');
    recentItems.forEach(item => {
      item.addEventListener('click', () => {
        const query = item.getAttribute('data-query');
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
          searchInput.value = query;
          performSearch(query);
        }
      });
    });
  }

  /**
   * Save search to recent searches
   */
  function saveRecentSearch(query) {
    if (!query || query.length < 2) return;
    
    let recent = getRecentSearches();
    
    // Remove if already exists
    recent = recent.filter(q => q !== query);
    
    // Add to beginning
    recent.unshift(query);
    
    // Keep only 5 most recent
    recent = recent.slice(0, 5);
    
    localStorage.setItem('ivyRecentSearches', JSON.stringify(recent));
  }

  /**
   * Get recent searches from localStorage
   */
  function getRecentSearches() {
    try {
      const recent = localStorage.getItem('ivyRecentSearches');
      return recent ? JSON.parse(recent) : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Check if has recent searches
   */
  function hasRecentSearches() {
    return getRecentSearches().length > 0;
  }

  /**
   * Hide all search sections
   */
  function hideAllSections() {
    const sections = document.querySelectorAll('.search-section, .search-empty');
    sections.forEach(section => {
      section.style.display = 'none';
    });
  }

  /**
   * Show specific section
   */
  function showSection(className) {
    console.log('[Show Section] Attempting to show:', className);
    const section = document.querySelector(`.${className}`);
    if (section) {
      section.style.display = 'block';
      console.log('[Show Section] ✅ Showed section:', className);
    } else {
      console.warn('[Show Section] ⚠️ Section not found:', className);
    }
  }

  /**
   * Update selected result with keyboard
   */
  function updateSelectedResult() {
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

  // Perform search
  async function performSearch(query) {
    console.log('[Perform Search] Query:', query);
    const searchResultsContent = document.getElementById('search-results-content');
    const searchResultsList = document.querySelector('.search-results-list');
    const searchEmpty = document.querySelector('.search-empty');
    const searchQueryText = document.getElementById('search-query-text');
    
    if (!searchResultsContent) return;

    // Hide other sections
    hideAllSections();
    
    // Show loading
    searchResultsContent.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-spa-primary"></div>
      </div>
    `;
    showSection('search-results-list');

    try {
      // Mock search data - replace with actual API call
      const results = await searchServices(query);
      console.log('[Perform Search] Found', results.length, 'results');
      
      currentResults = results;
      selectedIndex = -1;

      if (results.length === 0) {
        console.log('[Perform Search] No results, showing empty state');
        hideAllSections();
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
      searchResultsContent.innerHTML = `
        <div class="text-center py-12 text-red-500">
          <i class="material-icons text-4xl mb-2">error_outline</i>
          <p>Có lỗi xảy ra khi tìm kiếm</p>
        </div>
      `;
    }
  }

  /**
   * Cache for services data
   */
  let cachedServicesData = null;

  /**
   * Load services data from JSON (with caching)
   */
  async function loadServicesData() {
    if (cachedServicesData) {
      return cachedServicesData;
    }

    try {
      const baseUrl = window.BASE_URL || '';
      const response = await fetch(`${baseUrl}/assets/data/services.json`);
      if (!response.ok) {
        throw new Error(`Failed to load services: ${response.status}`);
      }
      const data = await response.json();
      cachedServicesData = data;
      console.log('[Search] Loaded services data:', data.services?.length, 'services');
      return data;
    } catch (error) {
      console.error('[Search] Error loading services.json:', error);
      return { categories: [], services: [] };
    }
  }

  /**
   * Get category icon by categoryId
   */
  function getCategoryIcon(categoryId, categories) {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.icon || 'spa';
  }

  /**
   * Search services from services.json
   */
  async function searchServices(query) {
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
    }).map((service, index) => {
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
        price: service.price,
        duration: service.duration
      };
    });

    console.log('[Search] Found', results.length, 'matching services');
    return results;
  }

  // Display search results
  function displaySearchResults(results, query) {
    const searchResultsContent = document.getElementById('search-results-content');
    if (!searchResultsContent) return;

    const resultsText = t('search.foundResultsFor', { count: results.length, query: query });

    let html = `
      <div class="mb-4 text-sm text-spa-ink/60 font-montserrat">
        ${resultsText}
      </div>
    `;

    results.forEach((result, index) => {
      html += `
        <a href="${result.url}" class="search-result-item block group mb-2" data-index="${index}">
          <div class="flex items-start gap-4 p-4 rounded-lg hover:bg-spa-highlight transition-all">
            <div class="w-10 h-10 rounded-full bg-spa-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-spa-primary/20 transition-colors">
              <i class="material-icons text-spa-primary" style="font-size: 20px;">${result.icon}</i>
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="font-montserrat font-semibold text-spa-ink group-hover:text-spa-primary transition-colors">
                ${highlightMatch(result.name, query)}
              </h4>
              <p class="text-sm text-spa-ink/60 font-futura mt-1">${result.category}</p>
              ${result.description ? `<p class="text-sm text-spa-ink/70 font-futura mt-1">${result.description}</p>` : ''}
            </div>
            <i class="material-icons text-spa-ink/30 group-hover:text-spa-primary group-hover:translate-x-1 transition-all">arrow_forward</i>
          </div>
        </a>
      `;
    });

    searchResultsContent.innerHTML = html;

    // Add click tracking
    const resultItems = searchResultsContent.querySelectorAll('.search-result-item');
    resultItems.forEach(item => {
      item.addEventListener('click', (e) => {
        saveRecentSearch(query);
        console.log('Search result clicked:', item.href);
      });
    });
  }

  /**
   * Highlight matching text
   */
  function highlightMatch(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark class="bg-spa-primary/20 text-spa-primary">$1</mark>');
  }

  // Auto-initialize when DOM ready (lazy - only sets up listeners)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureInitialized(); // Try to init, but don't fail if component not loaded yet
    });
  } else {
    ensureInitialized();
  }
})();
