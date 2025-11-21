/**
 * IVY SPA - Global Header Component JavaScript
 * Handles header scroll effects, mobile menu, language switching, and theme toggle
 */

(function() {
    'use strict';

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    function init() {
        initHeaderScroll();
        initLanguageSwitcher();
        initSearchToggle();
        initThemeToggle();
        initMobileMenu();
        initI18nSubscription();
        syncLanguageButtonsWithStorage(); // Sync language buttons on init
    }

    // Expose init function globally for re-initialization after dynamic component loading
    window.reinitGlobalHeader = init;

    /**
     * Header scroll effect - adds 'scrolled' class when page is scrolled
     */
    function initHeaderScroll() {
        const header = document.getElementById('global-header');
        if (!header) return;

        function handleScroll() {
            if (window.scrollY > 20) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Check initial state
    }

    /**
     * Language Switcher Dropdown
     */
    function initLanguageSwitcher() {
        // Regular header
        const toggleBtn = document.getElementById('lang-toggle-btn');
        const dropdownMenu = document.getElementById('lang-dropdown-menu');
        const dropdownIcon = document.getElementById('lang-dropdown-icon');
        const currentLangText = document.getElementById('current-lang');
        const langOptions = document.querySelectorAll('.lang-option');
        
        // Transparent header
        const toggleBtnTransparent = document.getElementById('lang-toggle-btn-transparent');
        const dropdownMenuTransparent = document.getElementById('lang-dropdown-menu-transparent');
        const dropdownIconTransparent = document.getElementById('lang-dropdown-icon-transparent');
        const currentLangTextTransparent = document.getElementById('current-lang-transparent');
        const langOptionsTransparent = document.querySelectorAll('.lang-option-transparent');
        
        // Center header
        const toggleBtnCenter = document.getElementById('lang-toggle-btn-center');
        const dropdownMenuCenter = document.getElementById('lang-dropdown-menu-center');
        const dropdownIconCenter = document.getElementById('lang-dropdown-icon-center');
        const currentLangTextCenter = document.getElementById('current-lang-center');
        const langOptionsCenter = document.querySelectorAll('.lang-option-center');
        
        // Initialize regular header language switcher
        if (toggleBtn && dropdownMenu) {
            initLanguageDropdown(toggleBtn, dropdownMenu, dropdownIcon, currentLangText, langOptions, 'lang-switcher');
        }
        
        // Initialize transparent header language switcher
        if (toggleBtnTransparent && dropdownMenuTransparent) {
            initLanguageDropdown(toggleBtnTransparent, dropdownMenuTransparent, dropdownIconTransparent, currentLangTextTransparent, langOptionsTransparent, 'lang-switcher-transparent');
        }
        
        // Initialize center header language switcher
        if (toggleBtnCenter && dropdownMenuCenter) {
            initLanguageDropdown(toggleBtnCenter, dropdownMenuCenter, dropdownIconCenter, currentLangTextCenter, langOptionsCenter, 'lang-switcher-center');
        }
    }

    /**
     * Initialize language dropdown (reusable for both header types)
     */
    function initLanguageDropdown(toggleBtn, dropdownMenu, dropdownIcon, currentLangText, langOptions, containerClass) {
        let isOpen = false;

        // Toggle dropdown on button click
        toggleBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleDropdown();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            const container = document.getElementById(containerClass);
            if (isOpen && container && !container.contains(e.target)) {
                closeDropdown();
            }
        });

        // Language selection
        langOptions.forEach(option => {
            option.addEventListener('click', async function() {
                console.log('[Language Switcher] Click detected on option:', this);
                
                const selectedLang = this.getAttribute('data-lang');
                console.log('[Language Switcher] Selected language:', selectedLang);
                
                // Change language using i18n system
                if (window.i18n) {
                    console.log('[Language Switcher] window.i18n exists, calling changeLanguage()');
                    const success = await window.i18n.changeLanguage(selectedLang);
                    console.log('[Language Switcher] changeLanguage() result:', success);
                    
                    if (!success) {
                        console.error('[Language Switcher] Failed to change language to:', selectedLang);
                        return;
                    }
                } else {
                    console.error('[Language Switcher] window.i18n not found!');
                }
                
                // Remove active from all options
                langOptions.forEach(opt => {
                    opt.classList.remove('active');
                    const checkIcon = opt.querySelector('.lang-check, .lang-check-transparent, .lang-check-center');
                    if (checkIcon) checkIcon.classList.add('opacity-0');
                });
                
                // Add active to selected
                this.classList.add('active');
                const checkIcon = this.querySelector('.lang-check, .lang-check-transparent, .lang-check-center');
                if (checkIcon) checkIcon.classList.remove('opacity-0');
                
                // Update current language display in ALL header variants
                const allLangTexts = document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center');
                allLangTexts.forEach(langText => {
                    if (langText) {
                        langText.textContent = selectedLang.toUpperCase();
                    }
                });
                console.log('[Language Switcher] Updated', allLangTexts.length, 'language button texts to:', selectedLang.toUpperCase());
                
                console.log('[Language Switcher] Language changed to:', selectedLang);
                
                // Close dropdown
                closeDropdown();
                
                // Dispatch custom event for other components
                window.dispatchEvent(new CustomEvent('ivy:languagechange', {
                    detail: { language: selectedLang }
                }));
                console.log('[Language Switcher] Dispatched ivy:languagechange event');
            });
        });

        function toggleDropdown() {
            isOpen = !isOpen;
            
            if (isOpen) {
                openDropdown();
            } else {
                closeDropdown();
            }
        }

        function openDropdown() {
            dropdownMenu.classList.remove('opacity-0', 'invisible', 'translate-y-[-10px]');
            dropdownMenu.classList.add('opacity-100', 'visible', 'translate-y-0');
            if (dropdownIcon) dropdownIcon.style.transform = 'rotate(180deg)';
            toggleBtn.setAttribute('aria-expanded', 'true');
            isOpen = true;
        }

        function closeDropdown() {
            dropdownMenu.classList.add('opacity-0', 'invisible', 'translate-y-[-10px]');
            dropdownMenu.classList.remove('opacity-100', 'visible', 'translate-y-0');
            if (dropdownIcon) dropdownIcon.style.transform = 'rotate(0deg)';
            toggleBtn.setAttribute('aria-expanded', 'false');
            isOpen = false;
        }
    }

    /**
     * Dark Mode Toggle
     */
    function initThemeToggle() {
        console.log('[Theme Toggle] Initializing...');
        
        // Get saved theme or default to light
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // CRITICAL: Sync with Tailwind's dark mode class
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        
        console.log('[Theme Toggle] Current theme:', savedTheme);
        
        function updateThemeIcon(iconElement, theme) {
            if (iconElement) {
                iconElement.textContent = theme === 'dark' ? 'brightness_7' : 'brightness_4';
                console.log('[Theme Toggle] Updated icon to:', iconElement.textContent);
            }
        }
        
        function handleThemeToggle() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            console.log('[Theme Toggle] Clicked, changing from', currentTheme, 'to', newTheme);
            
            // Update HTML attribute
            document.documentElement.setAttribute('data-theme', newTheme);
            
            // CRITICAL: Sync with Tailwind's dark mode class
            if (newTheme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
            
            // Also update body class as fallback
            document.body.classList.remove('theme-light', 'theme-dark');
            document.body.classList.add(`theme-${newTheme}`);
            
            // Save to localStorage
            localStorage.setItem('theme', newTheme);
            
            // Update ALL theme toggle icons on page (regular, transparent, center)
            const allThemeIcons = document.querySelectorAll('#theme-toggle-icon, #theme-toggle-icon-transparent, #theme-toggle-icon-center');
            allThemeIcons.forEach(icon => updateThemeIcon(icon, newTheme));
            
            console.log('[Theme Toggle] Updated', allThemeIcons.length, 'icons');
        }
        
        // Find and setup ALL theme toggle buttons (regular, transparent, center)
        const allThemeButtons = document.querySelectorAll('#theme-toggle, #theme-toggle-transparent, #theme-toggle-center');
        
        console.log('[Theme Toggle] Found', allThemeButtons.length, 'theme toggle buttons');
        
        // Initialize all icons with current theme
        const allThemeIcons = document.querySelectorAll('#theme-toggle-icon, #theme-toggle-icon-transparent, #theme-toggle-icon-center');
        allThemeIcons.forEach(icon => updateThemeIcon(icon, savedTheme));
        
        // Add click listeners to all buttons
        allThemeButtons.forEach((button, index) => {
            // Remove old listeners by cloning
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);
            
            // Add new listener
            newButton.addEventListener('click', handleThemeToggle);
            console.log('[Theme Toggle] Setup button', index + 1);
        });
    }

    /**
     * Search Toggle - triggers global search panel
     */
    function initSearchToggle() {
        const searchToggle = document.getElementById('search-toggle');
        const searchToggleTransparent = document.getElementById('search-toggle-transparent');
        const searchToggleCenter = document.getElementById('search-toggle-center');
        
        console.log('🔍 initSearchToggle called');
        console.log('searchToggle:', searchToggle);
        console.log('searchToggleTransparent:', searchToggleTransparent);
        console.log('searchToggleCenter:', searchToggleCenter);
        
        const handleSearchToggle = (e) => {
            console.log('🔍 Search toggle clicked!');
            e.preventDefault();
            e.stopPropagation();
            
            // Ensure search panel is initialized
            if (typeof window.initIvySearch === 'function' && !window._ivySearchInitialized) {
                console.log('🔧 Initializing search panel...');
                window.initIvySearch();
                window._ivySearchInitialized = true;
                // Small delay to let init complete
                setTimeout(() => {
                    if (typeof window.openGlobalSearch === 'function') {
                        window.openGlobalSearch();
                    }
                }, 100);
                return;
            }
            
            // Trigger global search panel
            if (typeof window.openGlobalSearch === 'function') {
                console.log('✅ Using window.openGlobalSearch');
                window.openGlobalSearch();
            } else if (typeof window.openIvySearch === 'function') {
                console.log('✅ Using window.openIvySearch');
                window.openIvySearch();
            } else {
                console.error('❌ Search functions not available!');
                console.log('Available window functions:', Object.keys(window).filter(k => k.includes('search') || k.includes('Search')));
            }
        };
        
        if (searchToggle) {
            console.log('✅ Attaching listener to search-toggle');
            // Remove old listener
            const newSearchToggle = searchToggle.cloneNode(true);
            searchToggle.parentNode.replaceChild(newSearchToggle, searchToggle);
            newSearchToggle.addEventListener('click', handleSearchToggle);
        }
        
        if (searchToggleTransparent) {
            console.log('✅ Attaching listener to search-toggle-transparent');
            // Remove old listener
            const newSearchToggleTransparent = searchToggleTransparent.cloneNode(true);
            searchToggleTransparent.parentNode.replaceChild(newSearchToggleTransparent, searchToggleTransparent);
            newSearchToggleTransparent.addEventListener('click', handleSearchToggle);
        }
        
        if (searchToggleCenter) {
            console.log('✅ Attaching listener to search-toggle-center');
            // Remove old listener
            const newSearchToggleCenter = searchToggleCenter.cloneNode(true);
            searchToggleCenter.parentNode.replaceChild(newSearchToggleCenter, searchToggleCenter);
            newSearchToggleCenter.addEventListener('click', handleSearchToggle);
        }
        
        if (!searchToggle && !searchToggleTransparent && !searchToggleCenter) {
            console.warn('⚠️ No search toggle buttons found');
        }
    }

    /**
     * Mobile Menu
     */
    function initMobileMenu() {
        // Support multiple button IDs for different header types
        const menuOpen = document.getElementById('mobile-menu-open') || 
                        document.getElementById('mobile-menu-btn-transparent') ||
                        document.getElementById('mobile-menu-btn-center');
        
        if (!menuOpen) {
            // Silent fail - mobile menu button may not exist on all pages
            return;
        }

        console.log('✅ Mobile menu button found:', menuOpen.id);

        // Create mobile menu if it doesn't exist
        let mobileMenu = document.getElementById('mobile-menu');
        if (!mobileMenu) {
            createMobileMenu();
        }

        // Close menu function
        function closeMenu() {
            const menu = document.getElementById('mobile-menu');
            const menuOverlay = document.getElementById('mobile-menu-overlay');
            if (menu) {
                menu.classList.remove('open');
                document.body.style.overflow = '';
            }
            if (menuOverlay) {
                menuOverlay.classList.remove('show');
            }
        }

        // Open menu
        if (menuOpen) {
            menuOpen.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const menu = document.getElementById('mobile-menu');
                const menuOverlay = document.getElementById('mobile-menu-overlay');
                if (menu) {
                    menu.classList.add('open');
                    document.body.style.overflow = 'hidden';
                }
                if (menuOverlay) {
                    menuOverlay.classList.add('show');
                }
            });
        }

        // Attach close handlers after menu is created
        setTimeout(() => {
            const menuClose = document.getElementById('mobile-menu-close');
            const overlay = document.getElementById('mobile-menu-overlay');
            
            if (menuClose) {
                menuClose.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    closeMenu();
                });
                console.log('✅ Mobile menu close button listener attached');
            } else {
                console.warn('⚠️ Mobile menu close button not found');
            }

            if (overlay) {
                overlay.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    closeMenu();
                });
                console.log('✅ Mobile menu overlay listener attached');
            } else {
                console.warn('⚠️ Mobile menu overlay not found');
            }
        }, 100);

        // Close on ESC key
        document.addEventListener('keydown', (e) => {
            const menu = document.getElementById('mobile-menu');
            if (e.key === 'Escape' && menu && menu.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    /**
     * Create Mobile Menu Structure with Accordion Megamenu
     */
    async function createMobileMenu() {
        // Load menu data
        const menuData = await loadMenuData();
        
        const menuHTML = `
<!-- Mobile Menu Overlay -->
<div id="mobile-menu-overlay" class="mobile-menu-overlay"></div>

<!-- Mobile Menu -->
<nav id="mobile-menu" class="mobile-menu">
    <div class="mobile-menu-header">
        <img src="/assets/images/SVG/logo-ivy-beauty-spa-2025.svg" alt="IVY BEAUTY SPA" class="h-16">
        <button id="mobile-menu-close" class="mobile-menu-close">
            <i class="material-icons">close</i>
        </button>
    </div>
    
    <div class="mobile-menu-content" id="mobile-menu-dynamic-content">
        <!-- Content will be dynamically generated -->
    </div>
</nav>

<style>
.mobile-menu-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background: rgba(43, 44, 40, 0.5);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    opacity: 0;
    visibility: hidden;
    z-index: 998;
    transition: opacity 0.3s ease, visibility 0.3s ease;
}
.mobile-menu-overlay.show {
    opacity: 1;
    visibility: visible;
}

.mobile-menu {
    position: fixed;
    top: 0;
    right: -100%;
    width: 85%;
    max-width: 360px;
    height: 100vh;
    background: white;
    overflow-y: auto;
    z-index: 999;
    box-shadow: -8px 0 32px rgba(0, 0, 0, 0.1);
    transition: right 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    padding: env(safe-area-inset-top, 0) 0 env(safe-area-inset-bottom, 0);
}
.mobile-menu.open {
    right: 0;
}

.mobile-menu-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid rgba(43, 44, 40, 0.1);
}

.mobile-menu-close {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    color: var(--spa-ink, #2B2C28);
    cursor: pointer;
    border-radius: 50%;
    transition: background 0.3s ease;
}
.mobile-menu-close:active {
    background: rgba(0, 0, 0, 0.05);
}

.mobile-menu-content {
    padding: 12px 24px 24px;
}

/* Mobile Menu Items */
.mobile-menu-item {
    margin-bottom: 4px;
}

a.mobile-menu-link,
button.mobile-menu-link {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    margin: 0;
    font-family: 'Montserrat', sans-serif;
    font-size: 15px;
    font-weight: 500;
    color: var(--spa-ink, #2B2C28);
    background: transparent;
    border: none;
    border-radius: 12px;
    transition: all 0.3s ease;
    text-decoration: none;
    text-align: left;
    cursor: pointer;
}

.mobile-menu-link-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
}

.mobile-menu-link:active {
    background: rgba(10, 186, 181, 0.1);
    transform: scale(0.98);
}

.mobile-menu-link .material-icons {
    font-size: 22px;
    color: var(--spa-ink, #2B2C28);
    opacity: 0.6;
    flex-shrink: 0;
}

.mobile-menu-link:hover .material-icons,
.mobile-menu-link:active .material-icons {
    opacity: 1;
    color: var(--spa-primary, #0ABAB5);
}

/* Accordion Toggle Icon */
.mobile-menu-toggle-icon {
    font-size: 20px;
    color: var(--spa-ink, #2B2C28);
    opacity: 0.4;
    transition: transform 0.3s ease, opacity 0.3s ease;
}

.mobile-menu-link.expanded .mobile-menu-toggle-icon {
    transform: rotate(90deg);
    opacity: 0.8;
    color: var(--spa-primary, #0ABAB5);
}

/* Accordion Submenu */
.mobile-submenu {
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    background: rgba(10, 186, 181, 0.03);
    border-radius: 12px;
    margin: 4px 0 8px 0;
}

.mobile-submenu.expanded {
    max-height: 2000px; /* Large enough for content */
}

.mobile-submenu-content {
    padding: 8px 0;
}

/* Submenu Category Title */
.mobile-submenu-category {
    padding: 12px 16px 8px 48px;
    font-family: 'Montserrat', sans-serif;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--spa-primary, #0ABAB5);
    opacity: 0.7;
}

/* Submenu Links */
.mobile-submenu-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px 10px 48px;
    font-family: 'Futura', sans-serif;
    font-size: 14px;
    font-weight: 400;
    color: var(--spa-ink, #2B2C28);
    text-decoration: none;
    transition: all 0.3s ease;
    border-radius: 8px;
    margin: 2px 8px;
}

.mobile-submenu-link:active {
    background: rgba(10, 186, 181, 0.15);
    transform: translateX(4px);
}

.mobile-submenu-link .material-icons {
    font-size: 18px;
    color: var(--spa-primary, #0ABAB5);
    opacity: 0.5;
}

.mobile-submenu-link:active .material-icons {
    opacity: 1;
}

/* Highlight Link */
.mobile-menu-link-highlight {
    color: var(--spa-primary, #0ABAB5);
    font-weight: 600;
}

.mobile-menu-link-highlight .material-icons {
    color: var(--spa-primary, #0ABAB5);
    opacity: 1;
}

/* Divider */
.mobile-menu-divider {
    height: 1px;
    background: rgba(43, 44, 40, 0.1);
    margin: 16px 0;
}

/* Booking Button */
.mobile-menu-btn-booking {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px 24px;
    background: var(--spa-primary, #0ABAB5);
    color: var(--spa-ink, #2B2C28);
    border: none;
    border-radius: 12px;
    font-family: 'Montserrat', sans-serif;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 16px rgba(10, 186, 181, 0.25);
    transition: all 0.3s ease;
    margin-top: 16px;
}

.mobile-menu-btn-booking .material-icons {
    font-size: 20px;
    color: var(--spa-ink, #2B2C28);
    opacity: 1;
}

.mobile-menu-btn-booking:active {
    transform: scale(0.98);
    box-shadow: 0 2px 8px rgba(10, 186, 181, 0.3);
}

/* Dark Mode */
[data-theme="dark"] .mobile-menu {
    background: var(--ivy-surface, #262929);
}

[data-theme="dark"] .mobile-menu-header {
    border-bottom-color: rgba(232, 230, 227, 0.1);
}

[data-theme="dark"] .mobile-menu-link,
[data-theme="dark"] .mobile-submenu-link {
    color: rgba(232, 230, 227, 0.9);
}

[data-theme="dark"] .mobile-menu-link .material-icons,
[data-theme="dark"] .mobile-submenu-link .material-icons {
    color: rgba(232, 230, 227, 0.7);
}

[data-theme="dark"] .mobile-submenu {
    background: rgba(16, 200, 194, 0.05);
}

[data-theme="dark"] .mobile-menu-divider {
    background: rgba(232, 230, 227, 0.1);
}
</style>
        `;
        
        document.body.insertAdjacentHTML('beforeend', menuHTML);
        
        // Render menu content dynamically
        await renderMobileMenuContent(menuData);
        
        // Update i18n elements in the newly created mobile menu
        console.log('[Mobile Menu] Created and updating translations...');
        if (window.i18n) {
            updateI18nElements();
        }
    }

    /**
     * Load menu data from JSON
     */
    async function loadMenuData() {
        try {
            const baseUrl = window.BASE_URL || '';
            const response = await fetch(`${baseUrl}/assets/data/menu-structure.json`);
            if (!response.ok) throw new Error('Failed to load menu data');
            const data = await response.json();
            return data.mainNav; // Return mainNav array directly
        } catch (error) {
            console.error('[Mobile Menu] Error loading menu data:', error);
            return null;
        }
    }

    /**
     * Render mobile menu content with accordion megamenu
     */
    async function renderMobileMenuContent(menuData) {
        const container = document.getElementById('mobile-menu-dynamic-content');
        if (!container) return;

        const lang = getCurrentLanguage();
        
        if (!menuData || !Array.isArray(menuData)) {
            console.warn('[Mobile Menu] Invalid menu data, using fallback');
            // Fallback to basic menu if data fails to load
            container.innerHTML = `
                <a href="/about.html" class="mobile-menu-link">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">business</i>
                        <span data-i18n-key="nav.about">Về IVY</span>
                    </div>
                </a>
                <a href="/services.html" class="mobile-menu-link">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">spa</i>
                        <span data-i18n-key="nav.services">Dịch Vụ</span>
                    </div>
                </a>
                <a href="/reviews.html" class="mobile-menu-link">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">star</i>
                        <span data-i18n-key="nav.reviews">Khách Hàng</span>
                    </div>
                </a>
                <a href="/faq.html" class="mobile-menu-link">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">help</i>
                        <span data-i18n-key="nav.faq">FAQ</span>
                    </div>
                </a>
                <a href="/contact.html" class="mobile-menu-link">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">location_on</i>
                        <span data-i18n-key="nav.contact">Liên Hệ</span>
                    </div>
                </a>
                <div class="mobile-menu-divider"></div>
                <a href="tel:0909123456" class="mobile-menu-link mobile-menu-link-highlight">
                    <div class="mobile-menu-link-content">
                        <i class="material-icons">phone</i>
                        <span>0909 123 456</span>
                    </div>
                </a>
                <button data-booking-modal-open class="mobile-menu-btn-booking">
                    <i class="material-icons">calendar_month</i>
                    <span data-i18n-key="nav.bookNow">Đặt Lịch Ngay</span>
                </button>
            `;
            return;
        }

        let html = '';

        // Render menu items from JSON (mainNav array)
        menuData.forEach(item => {
            const label = item.label[lang] || item.label.vi;
            const hasMegamenu = item.megamenu && item.megamenu.columns && item.megamenu.columns.length > 0;
            
            // Determine icon - fallback based on ID if not specified
            const iconMap = {
                'about': 'business',
                'services': 'spa',
                'customers': 'star',
                'faq': 'help',
                'contact': 'location_on'
            };
            const icon = item.icon || iconMap[item.id] || 'arrow_forward';

            if (hasMegamenu) {
                // Accordion item with megamenu
                html += `
                <div class="mobile-menu-item">
                    <button class="mobile-menu-link" data-accordion-toggle="${item.id}">
                        <div class="mobile-menu-link-content">
                            <i class="material-icons">${icon}</i>
                            <span>${label}</span>
                        </div>
                        <i class="material-icons mobile-menu-toggle-icon">chevron_right</i>
                    </button>
                    <div class="mobile-submenu" id="submenu-${item.id}">
                        <div class="mobile-submenu-content">
                            ${renderMegamenuColumns(item.megamenu.columns, lang)}
                        </div>
                    </div>
                </div>
                `;
            } else {
                // Simple link
                html += `
                <div class="mobile-menu-item">
                    <a href="${item.href}" class="mobile-menu-link">
                        <div class="mobile-menu-link-content">
                            <i class="material-icons">${icon}</i>
                            <span>${label}</span>
                        </div>
                    </a>
                </div>
                `;
            }
        });

        // Add divider and footer
        html += `
            <div class="mobile-menu-divider"></div>
            <a href="tel:0909123456" class="mobile-menu-link mobile-menu-link-highlight">
                <div class="mobile-menu-link-content">
                    <i class="material-icons">phone</i>
                    <span>0909 123 456</span>
                </div>
            </a>
            <button data-booking-modal-open class="mobile-menu-btn-booking">
                <i class="material-icons">calendar_month</i>
                <span data-i18n-key="nav.bookNow">Đặt Lịch Ngay</span>
            </button>
        `;

        container.innerHTML = html;

        // Attach accordion event listeners
        attachAccordionListeners();
    }

    /**
     * Render megamenu columns for mobile accordion
     */
    function renderMegamenuColumns(columns, lang) {
        let html = '';

        columns.forEach(column => {
            // Skip featured columns in mobile view
            if (column.type === 'featured') return;
            
            if (column.title) {
                const title = typeof column.title === 'object' 
                    ? (column.title[lang] || column.title.vi) 
                    : column.title;
                html += `<div class="mobile-submenu-category">${title}</div>`;
            }

            if (column.items && column.items.length > 0) {
                column.items.forEach(item => {
                    const label = typeof item.label === 'object'
                        ? (item.label[lang] || item.label.vi)
                        : item.label;
                    const icon = item.icon || 'arrow_forward';
                    
                    html += `
                        <a href="${item.href}" class="mobile-submenu-link">
                            <i class="material-icons">${icon}</i>
                            <span>${label}</span>
                        </a>
                    `;
                });
            }

            // Render subSections if exists
            if (column.subSections && column.subSections.length > 0) {
                column.subSections.forEach(subSection => {
                    if (subSection.title) {
                        const subTitle = typeof subSection.title === 'object'
                            ? (subSection.title[lang] || subSection.title.vi)
                            : subSection.title;
                        html += `<div class="mobile-submenu-category">${subTitle}</div>`;
                    }

                    if (subSection.items && subSection.items.length > 0) {
                        subSection.items.forEach(item => {
                            const label = typeof item.label === 'object'
                                ? (item.label[lang] || item.label.vi)
                                : item.label;
                            const icon = item.icon || 'arrow_forward';
                            
                            html += `
                                <a href="${item.href}" class="mobile-submenu-link">
                                    <i class="material-icons">${icon}</i>
                                    <span>${label}</span>
                                </a>
                            `;
                        });
                    }
                });
            }
        });

        return html;
    }

    /**
     * Attach accordion toggle listeners
     */
    function attachAccordionListeners() {
        const accordionToggles = document.querySelectorAll('[data-accordion-toggle]');

        accordionToggles.forEach(toggle => {
            toggle.addEventListener('click', function() {
                const targetId = this.getAttribute('data-accordion-toggle');
                const submenu = document.getElementById(`submenu-${targetId}`);

                if (!submenu) return;

                // Toggle expanded state
                const isExpanded = submenu.classList.contains('expanded');

                if (isExpanded) {
                    // Collapse
                    submenu.classList.remove('expanded');
                    this.classList.remove('expanded');
                } else {
                    // Collapse all other submenus
                    document.querySelectorAll('.mobile-submenu.expanded').forEach(s => {
                        s.classList.remove('expanded');
                    });
                    document.querySelectorAll('.mobile-menu-link.expanded').forEach(l => {
                        l.classList.remove('expanded');
                    });

                    // Expand this submenu
                    submenu.classList.add('expanded');
                    this.classList.add('expanded');
                }
            });
        });

        console.log('[Mobile Menu] Attached accordion listeners to', accordionToggles.length, 'items');
    }

    /**
     * Get current language
     */
    function getCurrentLanguage() {
        if (window.i18n && window.i18n.getLanguage) {
            return window.i18n.getLanguage();
        }
        return localStorage.getItem('ivy_language') || 'vi';
    }

    /**
     * Subscribe to i18n language changes and update menu + UI
     */
    function initI18nSubscription() {
        // Wait for i18n to be ready
        if (!window.i18n) {
            console.warn('[Header] i18n not loaded yet, retrying...');
            setTimeout(initI18nSubscription, 100);
            return;
        }

        console.log('[Header] Subscribing to language changes');
        
        // Subscribe to language changes
        window.i18n.subscribe((newLang) => {
            console.log('[Header] Language changed to:', newLang);
            
            // Update menu renderer - with retry logic for race conditions
            const updateMenu = () => {
                if (window.menuRenderer && window.menuRendererReady) {
                    window.menuRenderer.setLanguage(newLang);
                    console.log('[Header] ✅ Menu re-rendered in', newLang);
                    return true;
                }
                return false;
            };
            
            // Try immediately
            if (!updateMenu()) {
                console.warn('[Header] MenuRenderer not ready, waiting...');
                
                // Listen for menuRendererReady event
                const handleMenuReady = () => {
                    updateMenu();
                    window.removeEventListener('menuRendererReady', handleMenuReady);
                };
                window.addEventListener('menuRendererReady', handleMenuReady);
                
                // Also retry after delay as fallback
                setTimeout(() => {
                    if (updateMenu()) {
                        window.removeEventListener('menuRendererReady', handleMenuReady);
                    }
                }, 300);
            }
            
            // Update all elements with data-i18n-key attributes
            updateI18nElements();
            
            // Sync language buttons across all header variants
            syncLanguageButtonsWithStorage();
        });
        
        // Wait for i18n to be initialized before initial update
        const waitForI18nInit = setInterval(() => {
            // Check if translations are loaded by trying to get a translation
            const testTranslation = window.i18n.t('nav.about');
            if (testTranslation && testTranslation !== 'nav.about') {
                console.log('[Header] i18n initialized, performing initial update');
                clearInterval(waitForI18nInit);
                updateI18nElements();
                syncLanguageButtonsWithStorage();
            }
        }, 100);
        
        // Timeout after 5 seconds
        setTimeout(() => {
            clearInterval(waitForI18nInit);
            console.log('[Header] i18n init timeout, forcing update anyway');
            updateI18nElements();
            syncLanguageButtonsWithStorage();
        }, 5000);
    }
    
    /**
     * Update all elements with data-i18n-key attributes
     * Note: Only applies to elements without child elements (like icons)
     * For buttons with icons, use aria-label instead
     */
    function updateI18nElements() {
        if (!window.i18n) return;
        
        // Update textContent with data-i18n-key
        const elements = document.querySelectorAll('[data-i18n-key]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n-key');
            if (key) {
                const translation = window.i18n.t(key);
                if (translation) {
                    el.textContent = translation;
                }
            }
        });
        
        // Update placeholder attributes with data-i18n-placeholder
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (key) {
                const translation = window.i18n.t(key);
                if (translation) {
                    el.placeholder = translation;
                }
            }
        });
        
        console.log(`[Header] Updated ${elements.length} i18n elements and ${placeholderElements.length} placeholders`);
    }

    /**
     * Sync language button states with localStorage on page load
     * Ensures all header variants show the correct language
     */
    function syncLanguageButtonsWithStorage() {
        try {
            // Get language from localStorage or i18n
            let currentLang = localStorage.getItem('ivy_language');
            
            // Fallback to i18n if storage is empty
            if (!currentLang && window.i18n) {
                currentLang = window.i18n.getLanguage();
            }
            
            // Default to 'vi' if still no language found
            if (!currentLang) {
                currentLang = 'vi';
            }
            
            console.log('[Language Sync] Syncing language buttons with:', currentLang);
            
            // Update all language button texts (regular, transparent, center)
            const allLangTexts = document.querySelectorAll('#current-lang, #current-lang-transparent, #current-lang-center');
            allLangTexts.forEach(langText => {
                if (langText) {
                    langText.textContent = currentLang.toUpperCase();
                }
            });
            
            // Update active states for all language options
            const allLangOptions = document.querySelectorAll('.lang-option, .lang-option-transparent, .lang-option-center');
            allLangOptions.forEach(option => {
                const optionLang = option.getAttribute('data-lang');
                const checkIcon = option.querySelector('.lang-check, .lang-check-transparent, .lang-check-center');
                
                if (optionLang === currentLang) {
                    option.classList.add('active');
                    if (checkIcon) checkIcon.classList.remove('opacity-0');
                } else {
                    option.classList.remove('active');
                    if (checkIcon) checkIcon.classList.add('opacity-0');
                }
            });
            
            console.log('[Language Sync] ✅ Synced', allLangTexts.length, 'buttons and', allLangOptions.length, 'options');
        } catch (error) {
            console.error('[Language Sync] Error:', error);
        }
    }

    /**
     * DEBUG: Mega Menu Animation Tracking
     * Tracks transparent header megamenu animation to diagnose scroll issues
     */
    function initMegaMenuDebug() {
        console.log('🔍 [MEGAMENU DEBUG] Initializing...');
        
        const megamenus = document.querySelectorAll('.header-transparent-center .megamenu');
        const navItems = document.querySelectorAll('.header-transparent-center .nav-item');
        
        console.log('[MEGAMENU] Found', megamenus.length, 'megamenus and', navItems.length, 'nav items');
        
        if (navItems.length === 0) {
            console.log('[MEGAMENU] No transparent header nav items found - debug disabled');
            return;
        }
        
        navItems.forEach((navItem, index) => {
            const megamenu = navItem.querySelector('.megamenu');
            const megamenuInner = navItem.querySelector('.megamenu-inner');
            
            if (!megamenu || !megamenuInner) {
                console.log(`[MENU ${index}] Missing megamenu or inner element`);
                return;
            }
            
            // Track hover state
            navItem.addEventListener('mouseenter', () => {
                console.log(`[MENU ${index}] 🖱️ HOVER IN`);
                console.log('  - Megamenu max-height:', getComputedStyle(megamenu).maxHeight);
                console.log('  - Megamenu clip-path:', getComputedStyle(megamenu).clipPath);
                console.log('  - Megamenu overflow:', getComputedStyle(megamenu).overflow);
                console.log('  - Inner transform:', getComputedStyle(megamenuInner).transform);
                console.log('  - Inner opacity:', getComputedStyle(megamenuInner).opacity);
            });
            
            navItem.addEventListener('mouseleave', () => {
                console.log(`[MENU ${index}] 👋 HOVER OUT`);
                console.log('  - Container transition-delay:', getComputedStyle(megamenu).transitionDelay);
                console.log('  - Container transition:', getComputedStyle(megamenu).transition);
                console.log('  - Inner transition-delay:', getComputedStyle(megamenuInner).transitionDelay);
                console.log('  - Inner transition:', getComputedStyle(megamenuInner).transition);
                
                // Track animation over time
                const startTime = Date.now();
                const checkAnimation = setInterval(() => {
                    const elapsed = Date.now() - startTime;
                    const maxHeight = getComputedStyle(megamenu).maxHeight;
                    const clipPath = getComputedStyle(megamenu).clipPath;
                    const overflow = getComputedStyle(megamenu).overflow;
                    const transform = getComputedStyle(megamenuInner).transform;
                    const opacity = getComputedStyle(megamenuInner).opacity;
                    
                    console.log(`  ⏱️ ${elapsed}ms: maxHeight=${maxHeight}, clip=${clipPath}, overflow=${overflow}, opacity=${opacity}`);
                    
                    // Stop tracking when collapsed
                    if (maxHeight === '0px' || opacity === '0') {
                        console.log(`[MENU ${index}] ✅ Animation complete (${elapsed}ms)`);
                        clearInterval(checkAnimation);
                    }
                }, 100); // Check every 100ms
                
                // Safety: stop after 2 seconds
                setTimeout(() => {
                    clearInterval(checkAnimation);
                    console.log(`[MENU ${index}] ⏰ Debug timeout (2s)`);
                }, 2000);
            });
            
            megamenu.addEventListener('mouseenter', () => {
                console.log(`[MENU ${index}] 🛡️ Megamenu hover IN (safe zone)`);
            });
            
            megamenu.addEventListener('mouseleave', () => {
                console.log(`[MENU ${index}] 🚪 Megamenu hover OUT (leaving safe zone)`);
            });
        });
        
        console.log('✅ [MEGAMENU DEBUG] Tracking enabled for', navItems.length, 'menus');
    }

    // Initialize debug tracking when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            // Wait for menu to be rendered
            setTimeout(initMegaMenuDebug, 500);
        });
    } else {
        setTimeout(initMegaMenuDebug, 500);
    }

})();
