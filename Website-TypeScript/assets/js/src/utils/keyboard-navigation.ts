/**
 * IVY SPA - Keyboard Navigation Handler
 * 
 * WCAG 2.1 AA compliant keyboard navigation for menus
 * Supports: Tab, Enter, Escape, Arrow keys
 * 
 * @module utils/keyboard-navigation
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// KEYBOARD NAVIGATION CLASS
// ========================================

class KeyboardNavigation {
    private currentFocusIndex: number = -1;
    private navItems: HTMLElement[] = [];
    private activeMegamenu: HTMLElement | null = null;
    private initialized: boolean = false;

    /**
     * Initialize keyboard navigation
     */
    public init(): void {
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
    private setupNavigation(): void {
        // Get all navigation items
        this.navItems = Array.from(
            document.querySelectorAll<HTMLElement>('.nav-item > a, .nav-item > .nav-link')
        );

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
            const navItemWrapper = item.closest<HTMLElement>('.nav-item');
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
            const target = e.target as HTMLElement;
            if (!target.closest('.nav-item')) {
                this.closeAllMegamenus();
            }
        });

        console.log(`[KeyboardNav] ✓ Initialized with ${this.navItems.length} nav items`);
    }

    /**
     * Handle keydown events on nav items
     */
    private handleNavItemKeydown(event: KeyboardEvent, index: number): void {
        const navItem = this.navItems[index];
        if (!navItem) return;
        
        const navItemWrapper = navItem.closest<HTMLElement>('.nav-item');
        const hasMegamenu = !!navItemWrapper?.querySelector('.megamenu');

        switch (event.key) {
            case 'Enter':
            case ' ': // Space
                event.preventDefault();

                if (hasMegamenu && navItemWrapper) {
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
                if (navItemWrapper) {
                    this.closeMegamenu(navItemWrapper);
                }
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
                if (hasMegamenu && navItemWrapper) {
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
                    const allFocusable = Array.from(
                        document.querySelectorAll<HTMLElement>('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
                    );
                    const currentIndex = allFocusable.indexOf(event.target as HTMLElement);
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
    private openMegamenu(navItemWrapper: HTMLElement): void {
        if (!navItemWrapper) return;

        const megamenu = navItemWrapper.querySelector<HTMLElement>('.megamenu');
        if (!megamenu) return;

        // Close other megamenus
        this.closeAllMegamenus();

        // Open this megamenu
        navItemWrapper.classList.add('megamenu-open');
        megamenu.removeAttribute('hidden');
        megamenu.style.display = 'block';

        // Update ARIA
        const trigger = navItemWrapper.querySelector<HTMLElement>('a, .nav-link');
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
    private closeMegamenu(navItemWrapper: HTMLElement | null): void {
        if (!navItemWrapper) return;

        const megamenu = navItemWrapper.querySelector<HTMLElement>('.megamenu');
        if (!megamenu) return;

        navItemWrapper.classList.remove('megamenu-open');
        megamenu.setAttribute('hidden', '');
        megamenu.style.display = 'none';

        // Update ARIA
        const trigger = navItemWrapper.querySelector<HTMLElement>('a, .nav-link');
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
    private closeAllMegamenus(): void {
        document.querySelectorAll<HTMLElement>('.nav-item').forEach(item => {
            this.closeMegamenu(item);
        });
    }

    /**
     * Setup keyboard navigation within megamenu
     */
    private setupMegamenuNavigation(megamenu: HTMLElement): void {
        const links = Array.from(megamenu.querySelectorAll<HTMLAnchorElement>('a'));

        links.forEach((link, index) => {
            // Ensure links are focusable
            if (!link.hasAttribute('tabindex')) {
                link.setAttribute('tabindex', '0');
            }

            // Add keyboard handler
            link.addEventListener('keydown', (e: KeyboardEvent) => {
                switch (e.key) {
                    case 'Escape':
                        e.preventDefault();
                        this.closeAllMegamenus();

                        // Return focus to nav item
                        const navItem = megamenu.closest('.nav-item')?.querySelector<HTMLElement>('a, .nav-link');
                        if (navItem) {
                            navItem.focus();
                        }
                        break;

                    case 'ArrowDown':
                        e.preventDefault();
                        const nextLink = links[index + 1];
                        if (nextLink) {
                            nextLink.focus();
                        }
                        break;

                    case 'ArrowUp':
                        e.preventDefault();
                        const prevLink = links[index - 1];
                        if (prevLink) {
                            prevLink.focus();
                        } else {
                            // Return to nav item
                            const navItem = megamenu.closest('.nav-item')?.querySelector<HTMLElement>('a, .nav-link');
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
    private focusFirstMegamenuLink(navItemWrapper: HTMLElement): void {
        if (!navItemWrapper) return;

        const megamenu = navItemWrapper.querySelector<HTMLElement>('.megamenu');
        if (!megamenu) return;

        const firstLink = megamenu.querySelector<HTMLElement>('a');
        if (firstLink) {
            firstLink.focus();
        }
    }

    /**
     * Focus next nav item
     */
    private focusNextNavItem(): void {
        const nextIndex = (this.currentFocusIndex + 1) % this.navItems.length;

        // Close current megamenu
        if (this.activeMegamenu) {
            this.closeMegamenu(this.activeMegamenu);
        }

        const nextItem = this.navItems[nextIndex];
        if (nextItem) {
            nextItem.focus();
        }
    }

    /**
     * Focus previous nav item
     */
    private focusPrevNavItem(): void {
        const prevIndex = this.currentFocusIndex - 1 < 0
            ? this.navItems.length - 1
            : this.currentFocusIndex - 1;

        // Close current megamenu
        if (this.activeMegamenu) {
            this.closeMegamenu(this.activeMegamenu);
        }

        const prevItem = this.navItems[prevIndex];
        if (prevItem) {
            prevItem.focus();
        }
    }

    /**
     * Destroy and cleanup
     */
    public destroy(): void {
        this.navItems = [];
        this.activeMegamenu = null;
        this.initialized = false;
    }
}

// ========================================
// AUTO-INITIALIZATION
// ========================================

const keyboardNav = new KeyboardNavigation();
keyboardNav.init();

// ========================================
// GLOBAL EXPORTS
// ========================================

declare global {
    interface Window {
        KeyboardNavigation: KeyboardNavigation;
    }
}

window.KeyboardNavigation = keyboardNav;

// Export for module usage
export default KeyboardNavigation;
export { keyboardNav };
