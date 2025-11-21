/**
 * IVY Spa - Quick Contact Dock Component
 * Consolidated design with toggle menu and click-outside handling
 * 
 * @module components/quick-contact-dock
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// GLOBAL STATE
// ========================================

declare global {
    interface Window {
        quickContactDockInitialized?: boolean;
        initQuickContactDock?: () => void;
    }
}

// ========================================
// STATE
// ========================================

let isMenuJustOpened = false;

// ========================================
// MENU CONTROLS
// ========================================

/**
 * Open contact menu
 */
function openMenu(menu: HTMLElement, toggleBtn: HTMLElement): void {
    console.log('📂 Opening contact menu');
    menu.classList.add('open');
    toggleBtn.classList.add('active');
    
    // Delay adding click-outside listener to prevent immediate close
    setTimeout(() => {
        isMenuJustOpened = false;
    }, 100);
}

/**
 * Close contact menu
 */
function closeMenu(menu: HTMLElement, toggleBtn: HTMLElement): void {
    console.log('📁 Closing contact menu');
    menu.classList.remove('open');
    toggleBtn.classList.remove('active');
    isMenuJustOpened = false;
}

// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Handle toggle button click
 */
function handleToggleClick(
    e: Event, 
    menu: HTMLElement, 
    toggleBtn: HTMLElement
): void {
    e.preventDefault();
    e.stopPropagation();
    console.log('🖱️ Toggle button clicked');
    
    const isOpen = menu.classList.contains('open');
    
    if (isOpen) {
        closeMenu(menu, toggleBtn);
    } else {
        isMenuJustOpened = true; // Set flag before opening
        openMenu(menu, toggleBtn);
    }
}

/**
 * Handle click outside menu
 */
function handleClickOutside(
    e: MouseEvent, 
    dock: HTMLElement | null, 
    menu: HTMLElement, 
    toggleBtn: HTMLElement
): void {
    // Don't close if menu was just opened
    if (isMenuJustOpened) {
        console.log('⏸️ Menu just opened, ignoring click outside');
        return;
    }
    
    if (dock && !dock.contains(e.target as Node)) {
        const menuWasOpen = menu.classList.contains('open');
        if (menuWasOpen) {
            console.log('🖱️ Clicked outside, closing menu');
            closeMenu(menu, toggleBtn);
        }
    }
}

/**
 * Handle ESC key press
 */
function handleEscapeKey(
    e: KeyboardEvent, 
    menu: HTMLElement, 
    toggleBtn: HTMLElement
): void {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
        console.log('⌨️ ESC pressed, closing menu');
        closeMenu(menu, toggleBtn);
    }
}

/**
 * Setup menu item click tracking
 */
function setupMenuItemTracking(menu: HTMLElement, toggleBtn: HTMLElement): void {
    const menuItems = menu.querySelectorAll<HTMLElement>('.contact-menu-item');
    console.log(`📋 Found ${menuItems.length} contact menu items`);
    
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const label = item.getAttribute('data-label');
            console.log('📞 Contact method clicked:', label);
            closeMenu(menu, toggleBtn);
        });
    });
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Try to initialize quick contact dock with retry logic
 */
function tryInit(attempts = 0): void {
    const toggleBtn = document.getElementById('quick-contact-toggle') as HTMLElement | null;
    const menu = document.getElementById('quick-contact-menu') as HTMLElement | null;
    const dock = document.getElementById('quick-contact-dock') as HTMLElement | null;
    
    // Debug logging
    console.log(`🔍 Quick contact dock init attempt ${attempts + 1}:`, {
        toggleBtn: !!toggleBtn,
        menu: !!menu,
        dock: !!dock
    });
    
    // If elements not found and we haven't exceeded max attempts, retry
    if ((!toggleBtn || !menu) && attempts < 10) {
        setTimeout(() => tryInit(attempts + 1), 100);
        return;
    }
    
    // If still not found after retries, give up
    if (!toggleBtn || !menu) {
        console.error('❌ Quick contact dock elements not found after 10 attempts');
        console.log('Available elements:', {
            'quick-contact-toggle': document.getElementById('quick-contact-toggle'),
            'quick-contact-menu': document.getElementById('quick-contact-menu'),
            'quick-contact-dock': document.getElementById('quick-contact-dock')
        });
        return;
    }
    
    // Mark as initialized
    window.quickContactDockInitialized = true;
    
    // Toggle menu handler
    const clickHandler = (e: Event) => handleToggleClick(e, menu, toggleBtn);
    
    // Remove any existing listener (prevent duplicates)
    toggleBtn.removeEventListener('click', clickHandler);
    toggleBtn.addEventListener('click', clickHandler);
    
    console.log('✅ Toggle button listener attached');
    
    // Close when clicking outside
    document.addEventListener('click', (e: MouseEvent) => {
        handleClickOutside(e, dock, menu, toggleBtn);
    });
    
    // Close on ESC
    document.addEventListener('keydown', (e: KeyboardEvent) => {
        handleEscapeKey(e, menu, toggleBtn);
    });
    
    // Setup menu item tracking
    setupMenuItemTracking(menu, toggleBtn);
    
    console.log('✅ Quick contact dock fully initialized (consolidated design)');
}

/**
 * Initialize quick contact dock
 */
function initQuickContactDock(): void {
    // Prevent multiple initializations
    if (window.quickContactDockInitialized) {
        console.log('⚠️ Quick contact dock already initialized, skipping...');
        return;
    }
    
    console.log('🚀 Manual quick contact dock initialization called');
    if (document.readyState === 'loading') {
        console.log('⏳ DOM loading, waiting for DOMContentLoaded...');
        document.addEventListener('DOMContentLoaded', () => tryInit());
    } else {
        console.log('✅ DOM ready, initializing with delay...');
        setTimeout(() => tryInit(), 100);
    }
}

// Expose global init function
window.initQuickContactDock = initQuickContactDock;

// Auto-init if script loaded after DOM ready
if (document.readyState !== 'loading') {
    initQuickContactDock();
} else {
    document.addEventListener('DOMContentLoaded', initQuickContactDock);
}

// Export for module usage
export { initQuickContactDock };
