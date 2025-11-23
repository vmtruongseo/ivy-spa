/**
 * Type definitions for Global Header component
 * 
 * Supports 3 header variants:
 * - Regular header (default)
 * - Transparent header (transparent-center)
 * - Center header (center layout)
 */

/**
 * Theme mode
 */
export type ThemeMode = 'light' | 'dark';

/**
 * Language code
 */
export type Language = 'vi' | 'en';

/**
 * Header scroll state
 */
export interface HeaderScrollState {
    isScrolled: boolean;
    lastScrollTop: number;
    isHidden: boolean;
}

/**
 * Language dropdown state
 */
export interface LanguageDropdownState {
    isOpen: boolean;
    activeLanguage: Language;
}

/**
 * Mobile menu state
 */
export interface MobileMenuState {
    isOpen: boolean;
    hasOverlay: boolean;
}

/**
 * Menu item data structure from menu-structure.json
 */
export interface MenuItem {
    id: string;
    label: {
        vi: string;
        en: string;
    };
    url?: string;
    icon?: string;
    type: 'link' | 'megamenu' | 'divider';
    megamenu?: MegaMenuData;
    children?: MenuItem[];
}

/**
 * Megamenu data structure
 */
export interface MegaMenuData {
    layout: 'grid' | 'list';
    columns?: MegaMenuColumn[];
}

/**
 * Megamenu column
 */
export interface MegaMenuColumn {
    title: {
        vi: string;
        en: string;
    };
    items: MegaMenuItem[];
}

/**
 * Megamenu item
 */
export interface MegaMenuItem {
    label: {
        vi: string;
        en: string;
    };
    url: string;
    icon?: string;
    description?: {
        vi: string;
        en: string;
    };
}

/**
 * Header configuration
 */
export interface HeaderConfig {
    scrollThreshold: number;
    scrollHideThreshold: number;
    mobileBreakpoint: number;
}

/**
 * Global header class interface
 */
export interface GlobalHeader {
    init(): void;
    destroy(): void;
    updateLanguage(lang: Language): void;
    updateTheme(theme: ThemeMode): void;
    openMobileMenu(): void;
    closeMobileMenu(): void;
}

/**
 * Window interface extension for global header
 */
declare global {
    interface Window {
        /**
         * Re-initialize global header (exposed for dynamic content)
         */
        reinitGlobalHeader?: () => void;
        
        /**
         * Menu renderer instance
         */
        menuRenderer?: {
            setLanguage: (lang: Language) => void;
        };
        
        /**
         * Menu renderer ready flag
         */
        menuRendererReady?: boolean;
        
        /**
         * Ivy search initialization
         */
        initIvySearch?: () => void;
        
        /**
         * Ivy search initialized flag
         */
        _ivySearchInitialized?: boolean;
        
        /**
         * Open global search function
         */
        openGlobalSearch?: () => void;
        
        /**
         * Close global search function
         */
        closeGlobalSearch?: () => void;
    }
}
