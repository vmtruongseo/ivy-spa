/**
 * IVY SPA - Global Keyboard Shortcuts (Hotkeys)
 * 
 * Provides global keyboard shortcuts for common actions:
 * - Ctrl+K (Cmd+K on Mac): Open search
 * - Ctrl+B (Cmd+B on Mac): Open booking modal
 * - Esc: Close modals/overlays
 * 
 * @module utils/global-hotkeys
 * @version 1.0.0 (TypeScript)
 */

// ========================================
// GLOBAL HOTKEYS CLASS
// ========================================

class GlobalHotkeys {
    private initialized: boolean = false;
    private boundHandler: ((e: KeyboardEvent) => void) | null = null;

    /**
     * Initialize global hotkeys
     */
    public init(): void {
        if (this.initialized) {
            console.warn('[GlobalHotkeys] Already initialized');
            return;
        }

        this.boundHandler = this.handleKeydown.bind(this);
        document.addEventListener('keydown', this.boundHandler);

        this.initialized = true;
        console.log('[GlobalHotkeys] ✓ Initialized (Ctrl+K: Search, Ctrl+B: Booking, Esc: Close)');
    }

    /**
     * Handle global keydown events
     */
    private handleKeydown(event: KeyboardEvent): void {
        const target = event.target as HTMLElement;
        const isInputField = target.tagName === 'INPUT' || 
                             target.tagName === 'TEXTAREA' || 
                             target.isContentEditable;

        // Ctrl+K or Cmd+K: Open Search (works even in input fields)
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            this.openSearch();
            return;
        }

        // Ctrl+B or Cmd+B: Open Booking Modal (only if not typing)
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b' && !isInputField) {
            event.preventDefault();
            this.openBookingModal();
            return;
        }

        // Esc: Close any open modal/overlay
        if (event.key === 'Escape') {
            this.closeActiveModal();
            return;
        }
    }

    /**
     * Open global search
     */
    private openSearch(): void {
        try {
            // Try global search open function (from global-search.ts)
            if (typeof (window as any).openGlobalSearch === 'function') {
                (window as any).openGlobalSearch();
                console.log('[GlobalHotkeys] ✓ Opened global search (Ctrl+K)');
                return;
            }

            // Fallback: Focus search input if exists
            const searchInput = document.querySelector<HTMLInputElement>('#globalSearchInput, .search-input, input[type="search"]');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
                console.log('[GlobalHotkeys] ✓ Focused search input (Ctrl+K)');
                return;
            }

            console.warn('[GlobalHotkeys] ⚠️ Search function not available');
        } catch (error) {
            console.error('[GlobalHotkeys] Failed to open search:', error);
        }
    }

    /**
     * Open booking modal
     */
    private openBookingModal(): void {
        try {
            // Try global booking modal function
            if (typeof (window as any).openBookingModal === 'function') {
                (window as any).openBookingModal();
                console.log('[GlobalHotkeys] ✓ Opened booking modal (Ctrl+B)');
                return;
            }

            // Fallback: Click booking button if exists
            const bookingButton = document.querySelector<HTMLElement>('.btn-booking, [data-booking], .booking-trigger');
            if (bookingButton) {
                bookingButton.click();
                console.log('[GlobalHotkeys] ✓ Clicked booking button (Ctrl+B)');
                return;
            }

            console.warn('[GlobalHotkeys] ⚠️ Booking modal function not available');
        } catch (error) {
            console.error('[GlobalHotkeys] Failed to open booking modal:', error);
        }
    }

    /**
     * Close active modal/overlay
     */
    private closeActiveModal(): void {
        try {
            // Close global search if open
            const searchPanel = document.getElementById('globalSearchPanel');
            if (searchPanel && searchPanel.classList.contains('active')) {
                if (typeof (window as any).closeGlobalSearch === 'function') {
                    (window as any).closeGlobalSearch();
                    console.log('[GlobalHotkeys] ✓ Closed search (Esc)');
                    return;
                }
                searchPanel.classList.remove('active');
                console.log('[GlobalHotkeys] ✓ Closed search panel (Esc)');
                return;
            }

            // Close booking modal if open
            const bookingModal = document.querySelector<HTMLElement>('#bookingModal.active, .booking-modal.active');
            if (bookingModal) {
                if (typeof (window as any).closeBookingModal === 'function') {
                    (window as any).closeBookingModal();
                    console.log('[GlobalHotkeys] ✓ Closed booking modal (Esc)');
                    return;
                }
                bookingModal.classList.remove('active');
                console.log('[GlobalHotkeys] ✓ Closed booking modal (Esc)');
                return;
            }

            // Close any other modal
            const activeModal = document.querySelector<HTMLElement>('.modal.active, .overlay.active, [role="dialog"][aria-hidden="false"]');
            if (activeModal) {
                activeModal.classList.remove('active');
                activeModal.setAttribute('aria-hidden', 'true');
                console.log('[GlobalHotkeys] ✓ Closed active modal (Esc)');
                return;
            }
        } catch (error) {
            console.error('[GlobalHotkeys] Failed to close modal:', error);
        }
    }

    /**
     * Destroy and cleanup
     */
    public destroy(): void {
        if (this.boundHandler) {
            document.removeEventListener('keydown', this.boundHandler);
            this.boundHandler = null;
        }
        this.initialized = false;
        console.log('[GlobalHotkeys] Destroyed');
    }
}

// ========================================
// AUTO-INITIALIZATION
// ========================================

const globalHotkeys = new GlobalHotkeys();

// Initialize after DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => globalHotkeys.init());
} else {
    globalHotkeys.init();
}

// ========================================
// GLOBAL EXPORTS
// ========================================

declare global {
    interface Window {
        globalHotkeys: GlobalHotkeys;
    }
}

window.globalHotkeys = globalHotkeys;

// Export for module usage
export default GlobalHotkeys;
export { globalHotkeys };
