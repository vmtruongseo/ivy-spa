/**
 * Menu Error Handler - Robust Menu Loading with Fallback
 * Ensures menu always renders even when JSON fails to load
 * 
 * @module utils/menu-error-handler
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface MenuItem {
    id: string;
    label: string;
    href: string;
    icon?: string;
}

interface MenuData {
    vi: MenuItem[];
    en: MenuItem[];
}

// ========================================
// FALLBACK MENU
// ========================================

const FALLBACK_MENU: MenuData = {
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

// ========================================
// MENU LOADING
// ========================================

/**
 * Load menu with comprehensive error handling
 */
async function loadMenuWithFallback(): Promise<MenuData> {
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
        return menuData as MenuData;

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.warn('⚠️ Menu JSON failed, using fallback:', errorMessage);
        return FALLBACK_MENU;
    }
}

// ========================================
// MENU RENDERING
// ========================================

/**
 * Render fallback menu (simple version)
 */
function renderFallbackMenu(language: Language = 'vi'): void {
    // Try multiple possible menu container selectors
    const menuContainer =
        document.querySelector<HTMLElement>('[data-menu-container]') ||
        document.querySelector<HTMLElement>('.menu-nav-links') ||
        document.querySelector<HTMLElement>('.nav-section nav') ||
        document.querySelector<HTMLElement>('nav[role="navigation"]');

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

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize menu with error handling
 */
async function initMenuWithErrorHandling(language: Language = 'vi'): Promise<void> {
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

// ========================================
// GLOBAL EXPORTS
// ========================================

declare global {
    interface Window {
        loadMenuWithFallback?: () => Promise<MenuData>;
        renderFallbackMenu?: (language: Language) => void;
        initMenuWithErrorHandling?: (language?: Language) => Promise<void>;
        renderMenu?: (menuData: MenuData, language: Language) => void;
    }
}

// Export for browser usage
if (typeof window !== 'undefined') {
    window.loadMenuWithFallback = loadMenuWithFallback;
    window.renderFallbackMenu = renderFallbackMenu;
    window.initMenuWithErrorHandling = initMenuWithErrorHandling;
}

// Export for module usage
export {
    loadMenuWithFallback,
    renderFallbackMenu,
    initMenuWithErrorHandling,
    FALLBACK_MENU
};
