/**
 * Breadcrumb Renderer with i18n Support
 * Dynamically renders breadcrumb navigation with multi-language support
 * 
 * @module utils/breadcrumb-renderer
 * @version 2.0.0 (TypeScript)
 * 
 * @example
 * ```typescript
 * // Initialize breadcrumb
 * const breadcrumb = new BreadcrumbRenderer({
 *   containerId: 'breadcrumb',
 *   items: [
 *     { label: 'nav.home', href: '/home.html', icon: 'home' },
 *     { label: 'nav.services', href: '/services.html' },
 *     { label: 'menu.facialCare' }
 *   ]
 * });
 * breadcrumb.render();
 * 
 * // Update language
 * breadcrumb.updateLanguage('en');
 * 
 * // Update items
 * breadcrumb.setItems([...newItems]);
 * ```
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Breadcrumb item
 */
export interface BreadcrumbItem {
    label: string | { vi: string; en: string };
    href?: string;
    icon?: string;
}

/**
 * Breadcrumb configuration
 */
export interface BreadcrumbConfig {
    containerId?: string;
    items?: BreadcrumbItem[];
}

// ========================================
// BREADCRUMB RENDERER CLASS
// ========================================

export class BreadcrumbRenderer {
    private containerId: string;
    private items: BreadcrumbItem[];
    private language: Language;
    private container: HTMLElement | null;

    /**
     * @param config - Configuration object
     */
    constructor(config: BreadcrumbConfig) {
        this.containerId = config.containerId || 'breadcrumb';
        this.items = config.items || [];
        this.language = this.getCurrentLanguage();
        this.container = null;

        // Subscribe to language changes
        if (window.i18n && typeof window.i18n.subscribe === 'function') {
            window.i18n.subscribe((lang: Language) => {
                this.language = lang;
                this.render();
            });
        }
    }

    /**
     * Get current language from i18n system or localStorage
     */
    private getCurrentLanguage(): Language {
        if (window.i18n && typeof window.i18n.getLanguage === 'function') {
            return window.i18n.getLanguage() as Language;
        }
        const stored = localStorage.getItem('language');
        return (stored === 'en' ? 'en' : 'vi') as Language;
    }

    /**
     * Get translated text for a label
     */
    private getText(label: string | { vi: string; en: string }): string {
        // If label is an object with language keys (from JSON data)
        if (typeof label === 'object' && label !== null) {
            return label[this.language] || label.vi || '';
        }

        // If i18n system is available, try to translate
        if (window.i18n && typeof window.i18n.t === 'function') {
            const translated = window.i18n.t(label);
            // If translation returns the key itself, it's not found - return original
            return translated !== label ? translated : label;
        }

        // Fallback: return as-is
        return label;
    }

    /**
     * Create breadcrumb item element
     */
    private createItem(item: BreadcrumbItem, index: number): string {
        const { label, href, icon } = item;
        const text = this.getText(label);
        const isLast = index === this.items.length - 1;

        // Schema.org structured data position
        const position = index + 1;

        let itemHTML = `
      <li class="breadcrumb-item" itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
    `;

        if (isLast || !href) {
            // Current page - no link
            itemHTML += `
        <span class="breadcrumb-current" itemprop="name">${text}</span>
        <meta itemprop="position" content="${position}">
      `;
        } else {
            // Link item
            itemHTML += `
        <a href="${href}" class="breadcrumb-link" itemprop="item">
          ${icon ? `<span class="material-icons">${icon}</span>` : ''}
          <span itemprop="name">${text}</span>
        </a>
        <meta itemprop="position" content="${position}">
      `;
        }

        itemHTML += '</li>';

        // Add separator if not last item
        if (!isLast) {
            itemHTML += `
        <li class="breadcrumb-item">
          <span class="breadcrumb-separator material-icons">chevron_right</span>
        </li>
      `;
        }

        return itemHTML;
    }

    /**
     * Render breadcrumb navigation
     */
    public render(): void {
        // Get container
        this.container = document.getElementById(this.containerId);

        if (!this.container) {
            console.warn(`[BreadcrumbRenderer] Container #${this.containerId} not found`);
            return;
        }

        // Find breadcrumb list element
        const breadcrumbList = this.container.querySelector<HTMLElement>('.breadcrumb-list');

        if (!breadcrumbList) {
            console.warn('[BreadcrumbRenderer] .breadcrumb-list not found in container');
            return;
        }

        // Generate HTML
        const itemsHTML = this.items
            .map((item, index) => this.createItem(item, index))
            .join('');

        // Update DOM
        breadcrumbList.innerHTML = itemsHTML;
    }

    /**
     * Update breadcrumb items
     */
    public setItems(newItems: BreadcrumbItem[]): void {
        this.items = newItems;
        this.render();
    }

    /**
     * Add breadcrumb item
     */
    public addItem(item: BreadcrumbItem): void {
        this.items.push(item);
        this.render();
    }

    /**
     * Update language and re-render
     */
    public updateLanguage(lang: Language): void {
        this.language = lang;
        this.render();
    }

    /**
     * Destroy breadcrumb instance
     */
    public destroy(): void {
        if (this.container) {
            const breadcrumbList = this.container.querySelector<HTMLElement>('.breadcrumb-list');
            if (breadcrumbList) {
                breadcrumbList.innerHTML = '';
            }
        }
    }
}

// Global export for browser (backward compatibility)
declare global {
    interface Window {
        BreadcrumbRenderer?: typeof BreadcrumbRenderer;
    }
}

if (typeof window !== 'undefined') {
    window.BreadcrumbRenderer = BreadcrumbRenderer;
}

// Export as default
export default BreadcrumbRenderer;
