/**
 * IVY SPA - Keyboard Navigation Handler
 * 
 * WCAG 2.1 AA compliant keyboard navigation for menus
 * Supports: Tab, Enter, Escape, Arrow keys
 */

class KeyboardNavigation {
    constructor() {
        this.currentFocusIndex = -1;
        this.navItems = [];
        this.megamenuItems = [];
        this.activeMegamenu = null;
        this.initialized = false;
    }

    /**
     * Initialize keyboard navigation
     */
    init() {
        if (this.initialized) return;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupNavigation());
        } else {
            this.setupNavigation();
        }
        
        this.initialized = true;
    }

    /**
     * Setup navigation handlers
     */
    setupNavigation() {
        // Get all navigation items
        this.navItems = Array.from(document.querySelectorAll('.nav-item > a, .nav-item > .nav-link'));
        
        if (this.navItems.length === 0) {
            console.warn('[KeyboardNav] No nav items found');
            return;
        }

        // Add keyboard event listeners to each nav item
        this.navItems.forEach((item, index) => {
            // Set tabindex
            item.setAttribute('tabindex', '0');
            
            // Add keyboard handlers
            item.addEventListener('keydown', (e) => this.handleNavItemKeydown(e, index));
            
            // Track focus
            item.addEventListener('focus', () => {
                this.currentFocusIndex = index;
            });

            // Handle mouse hover (open megamenu)
            const navItemWrapper = item.closest('.nav-item');
            if (navItemWrapper) {
                navItemWrapper.addEventListener('mouseenter', () => {
                    this.openMegamenu(navItemWrapper);
                });
                
                navItemWrapper.addEventListener('mouseleave', () => {
                    this.closeMegamenu(navItemWrapper);
                });
            }
        });

        // Close megamenu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-item')) {
                this.closeAllMegamenus();
            }
        });

        console.log(`[KeyboardNav] ✓ Initialized with ${this.navItems.length} nav items`);
    }

    /**
     * Handle keydown events on nav items
     */
    handleNavItemKeydown(event, index) {
        const navItem = this.navItems[index];
        const navItemWrapper = navItem.closest('.nav-item');
        const hasMegamenu = navItemWrapper?.querySelector('.megamenu');

        switch(event.key) {
            case 'Enter':
            case ' ': // Space
                event.preventDefault();
                
                if (hasMegamenu) {
                    // Toggle megamenu
                    if (this.activeMegamenu === navItemWrapper) {
                        this.closeMegamenu(navItemWrapper);
                    } else {
                        this.openMegamenu(navItemWrapper);
                        
                        // Focus first link in megamenu after opening
                        setTimeout(() => {
                            this.focusFirstMegamenuLink(navItemWrapper);
                        }, 50);
                    }
                } else {
                    // Direct link - navigate
                    navItem.click();
                }
                break;

            case 'Escape':
                event.preventDefault();
                this.closeMegamenu(navItemWrapper);
                navItem.focus();
                break;

            case 'ArrowRight':
                event.preventDefault();
                this.focusNextNavItem();
                break;

            case 'ArrowLeft':
                event.preventDefault();
                this.focusPrevNavItem();
                break;

            case 'ArrowDown':
                if (hasMegamenu) {
                    event.preventDefault();
                    
                    if (this.activeMegamenu !== navItemWrapper) {
                        this.openMegamenu(navItemWrapper);
                    }
                    
                    setTimeout(() => {
                        this.focusFirstMegamenuLink(navItemWrapper);
                    }, 50);
                }
                break;

            case 'Tab':
                // Let default Tab behavior work, but close megamenu if moving away
                if (!event.shiftKey) {
                    // Check if next focus will be outside nav
                    const allFocusable = Array.from(document.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'));
                    const currentIndex = allFocusable.indexOf(event.target);
                    const nextElement = allFocusable[currentIndex + 1];
                    
                    if (nextElement && !nextElement.closest('.nav-item')) {
                        this.closeAllMegamenus();
                    }
                }
                break;
        }
    }

    /**
     * Open megamenu
     */
    openMegamenu(navItemWrapper) {
        if (!navItemWrapper) return;
        
        const megamenu = navItemWrapper.querySelector('.megamenu');
        if (!megamenu) return;

        // Close other megamenus
        this.closeAllMegamenus();

        // Open this megamenu
        navItemWrapper.classList.add('megamenu-open');
        megamenu.removeAttribute('hidden');
        megamenu.style.display = 'block';
        
        // Update ARIA
        const trigger = navItemWrapper.querySelector('a, .nav-link');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'true');
        }

        this.activeMegamenu = navItemWrapper;
        
        // Setup megamenu item navigation
        this.setupMegamenuNavigation(megamenu);
    }

    /**
     * Close megamenu
     */
    closeMegamenu(navItemWrapper) {
        if (!navItemWrapper) return;
        
        const megamenu = navItemWrapper.querySelector('.megamenu');
        if (!megamenu) return;

        navItemWrapper.classList.remove('megamenu-open');
        megamenu.setAttribute('hidden', '');
        megamenu.style.display = 'none';
        
        // Update ARIA
        const trigger = navItemWrapper.querySelector('a, .nav-link');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
        }

        if (this.activeMegamenu === navItemWrapper) {
            this.activeMegamenu = null;
        }
    }

    /**
     * Close all megamenus
     */
    closeAllMegamenus() {
        document.querySelectorAll('.nav-item').forEach(item => {
            this.closeMegamenu(item);
        });
    }

    /**
     * Setup keyboard navigation within megamenu
     */
    setupMegamenuNavigation(megamenu) {
        const links = Array.from(megamenu.querySelectorAll('a'));
        
        links.forEach((link, index) => {
            // Ensure links are focusable
            if (!link.hasAttribute('tabindex')) {
                link.setAttribute('tabindex', '0');
            }

            // Add keyboard handler
            link.addEventListener('keydown', (e) => {
                switch(e.key) {
                    case 'Escape':
                        e.preventDefault();
                        this.closeAllMegamenus();
                        
                        // Return focus to nav item
                        const navItem = megamenu.closest('.nav-item')?.querySelector('a, .nav-link');
                        if (navItem) {
                            navItem.focus();
                        }
                        break;

                    case 'ArrowDown':
                        e.preventDefault();
                        if (links[index + 1]) {
                            links[index + 1].focus();
                        }
                        break;

                    case 'ArrowUp':
                        e.preventDefault();
                        if (links[index - 1]) {
                            links[index - 1].focus();
                        } else {
                            // Return to nav item
                            const navItem = megamenu.closest('.nav-item')?.querySelector('a, .nav-link');
                            if (navItem) {
                                navItem.focus();
                            }
                        }
                        break;

                    case 'Tab':
                        // Allow default Tab, but close megamenu if tabbing out
                        if (!e.shiftKey && index === links.length - 1) {
                            setTimeout(() => {
                                if (!megamenu.contains(document.activeElement)) {
                                    this.closeAllMegamenus();
                                }
                            }, 0);
                        }
                        break;
                }
            });
        });
    }

    /**
     * Focus first link in megamenu
     */
    focusFirstMegamenuLink(navItemWrapper) {
        if (!navItemWrapper) return;
        
        const megamenu = navItemWrapper.querySelector('.megamenu');
        if (!megamenu) return;

        const firstLink = megamenu.querySelector('a');
        if (firstLink) {
            firstLink.focus();
        }
    }

    /**
     * Focus next nav item
     */
    focusNextNavItem() {
        const nextIndex = (this.currentFocusIndex + 1) % this.navItems.length;
        
        // Close current megamenu
        if (this.activeMegamenu) {
            this.closeMegamenu(this.activeMegamenu);
        }
        
        this.navItems[nextIndex].focus();
    }

    /**
     * Focus previous nav item
     */
    focusPrevNavItem() {
        const prevIndex = this.currentFocusIndex - 1 < 0 
            ? this.navItems.length - 1 
            : this.currentFocusIndex - 1;
        
        // Close current megamenu
        if (this.activeMegamenu) {
            this.closeMegamenu(this.activeMegamenu);
        }
        
        this.navItems[prevIndex].focus();
    }

    /**
     * Destroy and cleanup
     */
    destroy() {
        this.navItems = [];
        this.megamenuItems = [];
        this.activeMegamenu = null;
        this.initialized = false;
    }
}

// Auto-initialize
const keyboardNav = new KeyboardNavigation();
keyboardNav.init();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KeyboardNavigation;
}

// Global instance
window.KeyboardNavigation = keyboardNav;
