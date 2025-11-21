/**
 * Menu Error Handler - Robust Menu Loading with Fallback
 * Xử lý lỗi tải menu triệt để với fallback menu
 */

// Fallback menu structure nếu JSON fails
const FALLBACK_MENU = {
  vi: [
    { id: 'home', label: 'Trang Chủ', href: '/index.html', icon: 'home' },
    { id: 'services', label: 'Dịch Vụ', href: '/services.html', icon: 'spa' },
    { id: 'about', label: 'Về IVY', href: '/about.html', icon: 'info' },
    { id: 'locations', label: 'Chi Nhánh', href: '/locations.html', icon: 'location_on' },
    { id: 'contact', label: 'Liên Hệ', href: '/contact.html', icon: 'contact_mail' }
  ],
  en: [
    { id: 'home', label: 'Home', href: '/index.html', icon: 'home' },
    { id: 'services', label: 'Services', href: '/services.html', icon: 'spa' },
    { id: 'about', label: 'About IVY', href: '/about.html', icon: 'info' },
    { id: 'locations', label: 'Locations', href: '/locations.html', icon: 'location_on' },
    { id: 'contact', label: 'Contact', href: '/contact.html', icon: 'contact_mail' }
  ]
};

/**
 * Load menu with comprehensive error handling
 * @returns {Promise<Object>} Menu data or fallback
 */
async function loadMenuWithFallback() {
  try {
    // Try loading from JSON
    const response = await fetch('/assets/data/menu-structure.json');
    
    if (!response.ok) {
      throw new Error(`Menu fetch failed: ${response.status}`);
    }
    
    const menuData = await response.json();
    
    // Validate menu data structure
    if (!menuData || typeof menuData !== 'object') {
      throw new Error('Invalid menu data structure');
    }
    
    console.log('✅ Menu loaded successfully from JSON');
    return menuData;
    
  } catch (error) {
    console.warn('⚠️ Menu JSON failed, using fallback:', error.message);
    return FALLBACK_MENU;
  }
}

/**
 * Render fallback menu (simple version)
 * @param {string} language - Current language (vi/en)
 */
function renderFallbackMenu(language = 'vi') {
  // Try multiple possible menu container selectors
  const menuContainer = 
    document.querySelector('[data-menu-container]') ||
    document.querySelector('.menu-nav-links') ||
    document.querySelector('.nav-section nav') ||
    document.querySelector('nav[role="navigation"]');
    
  if (!menuContainer) {
    console.error('❌ Menu container not found');
    return;
  }
  
  const menuItems = FALLBACK_MENU[language] || FALLBACK_MENU.vi;
  
  menuContainer.innerHTML = menuItems.map(item => `
    <a href="${item.href}" class="nav-item" style="display: flex; align-items: center; gap: 8px; padding: 8px 16px; color: var(--ivy-ink); text-decoration: none;">
      ${item.icon ? `<i class="material-icons" style="font-size: 20px;">${item.icon}</i>` : ''}
      <span>${item.label}</span>
    </a>
  `).join('');
  
  console.log('✅ Fallback menu rendered');
}

/**
 * Initialize menu with error handling
 * @param {string} language - Current language
 */
async function initMenuWithErrorHandling(language = 'vi') {
  try {
    const menuData = await loadMenuWithFallback();
    
    // If menu-renderer.js is available, use it
    if (typeof window.renderMenu === 'function') {
      window.renderMenu(menuData, language);
    } else {
      // Otherwise use simple fallback rendering
      renderFallbackMenu(language);
    }
    
  } catch (error) {
    console.error('❌ Critical menu error:', error);
    // Last resort: render basic fallback
    renderFallbackMenu(language);
  }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.loadMenuWithFallback = loadMenuWithFallback;
  window.renderFallbackMenu = renderFallbackMenu;
  window.initMenuWithErrorHandling = initMenuWithErrorHandling;
}
