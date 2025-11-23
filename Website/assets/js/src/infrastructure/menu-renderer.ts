/**
 * IVY SPA - Menu Renderer
 * 
 * Renders navigation menus from menu-structure.json
 * Supports both transparent and regular headers
 * Ready for headless CMS integration
 * 
 * @module infrastructure/menu-renderer
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface LocalizedText {
    vi: string;
    en: string;
}

interface MenuItem {
    label: string | LocalizedText;
    href: string;
    icon?: string;
}

interface FeaturedLink {
    label: string | LocalizedText;
    href: string;
    icon?: string;
}

interface FeatureBox {
    title: string | LocalizedText;
    subtitle?: string | LocalizedText;
    description: string | LocalizedText;
    className?: string;
    cta?: {
        label: string | LocalizedText;
        href: string;
        className?: string;
    };
    links?: FeaturedLink[];
}

interface MenuColumn {
    type?: 'featured';
    title?: string | LocalizedText;
    titleClassName?: string;
    subtitle?: string | LocalizedText;
    description?: string | LocalizedText;
    className?: string;
    items?: MenuItem[];
    subSections?: {
        title: string | LocalizedText;
        items: MenuItem[];
    }[];
    featured?: FeatureBox;
    cta?: {
        label: string | LocalizedText;
        href: string;
        className?: string;
    };
}

interface Megamenu {
    gridColumns?: number;
    columns: MenuColumn[];
}

interface NavItem {
    label: string | LocalizedText;
    href: string;
    megamenu?: Megamenu;
}

interface MenuData {
    mainNav: NavItem[];
    meta?: Record<string, any>;
}

interface MenuRendererOptions {
    language?: Language;
    baseUrl?: string;
}

// ========================================
// MENU RENDERER CLASS
// ========================================

class MenuRenderer {
    private language: Language;
    private menuData: MenuData | null = null;
    private baseUrl: string;

    constructor(options: MenuRendererOptions = {}) {
        this.language = options.language || 'vi';
        this.baseUrl = options.baseUrl || '';
    }

    /**
     * Load menu data from JSON file
     */
    async loadMenuData(): Promise<MenuData | null> {
        try {
            const response = await fetch(`${this.baseUrl}/assets/data/menu-structure.json`);
            this.menuData = await response.json();
            return this.menuData;
        } catch (error) {
            console.error('Failed to load menu data:', error);
            return null;
        }
    }

    /**
     * Get localized text
     */
    private getText(textObj: string | LocalizedText): string {
        if (typeof textObj === 'string') return textObj;
        const result = textObj[this.language] || textObj.vi || '';

        // Debug: Log if language mismatch
        if (this.language === 'en' && result === textObj.vi) {
            console.warn('[MenuRenderer] getText fallback to VI:', textObj);
        }

        return result;
    }

    /**
     * Render main navigation items
     */
    renderNavItems(): string {
        if (!this.menuData || !this.menuData.mainNav) return '';

        return this.menuData.mainNav.map(navItem => {
            const label = this.getText(navItem.label);
            const hasMegamenu = navItem.megamenu && navItem.megamenu.columns;

            return `
                <div class="nav-item relative group">
                    <a href="${navItem.href}" class="nav-link">${label}</a>
                    ${hasMegamenu && navItem.megamenu ? this.renderMegamenu(navItem.megamenu) : ''}
                </div>
            `;
        }).join('');
    }

    /**
     * Render megamenu structure
     */
    private renderMegamenu(megamenu: Megamenu): string {
        const gridColumns = megamenu.gridColumns || 4;
        const columnsHtml = megamenu.columns.map(col => this.renderMegamenuColumn(col)).join('');

        return `
            <div class="megamenu">
                <div class="megamenu-inner">
                    <div class="megamenu-grid container mx-auto px-6" style="grid-template-columns: repeat(${gridColumns}, minmax(0, 1fr));">
                        ${columnsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Render megamenu column
     */
    private renderMegamenuColumn(column: MenuColumn): string {
        // Featured column (special styling)
        if (column.type === 'featured') {
            return this.renderFeaturedColumn(column);
        }

        // Regular column with items
        const title = column.title ? this.getText(column.title) : '';
        const items = column.items || [];
        const subSections = column.subSections || [];

        let html = `<div class="megamenu-column">`;

        // Column title
        if (title) {
            html += `<h4 class="megamenu-column-title">${title}</h4>`;
        }

        // Main items
        html += items.map(item => this.renderMenuItem(item)).join('');

        // Sub-sections
        subSections.forEach(subSection => {
            const subTitle = this.getText(subSection.title);
            html += `<h4 class="megamenu-column-title mt-6">${subTitle}</h4>`;
            html += subSection.items.map(item => this.renderMenuItem(item)).join('');
        });

        // Featured box within column (Services menu pattern)
        if (column.featured) {
            html += this.renderFeaturedBox(column.featured);
        }

        html += `</div>`;
        return html;
    }

    /**
     * Render menu item link
     */
    private renderMenuItem(item: MenuItem): string {
        const label = this.getText(item.label);
        const icon = item.icon || 'arrow_forward';

        return `
            <a href="${item.href}" class="megamenu-link">
                <i class="material-icons">${icon}</i>
                <span>${label}</span>
            </a>
        `;
    }

    /**
     * Render featured column (Promotions pattern)
     */
    private renderFeaturedColumn(column: MenuColumn): string {
        const title = column.title ? this.getText(column.title) : '';
        const titleClass = column.titleClassName || '';
        const subtitle = column.subtitle ? this.getText(column.subtitle) : '';
        const description = column.description ? this.getText(column.description) : '';
        const className = column.className || '';

        let html = `<div class="megamenu-column ${className}">`;

        if (title) {
            html += `<h4 class="megamenu-column-title ${titleClass}">${title}</h4>`;
        }

        if (subtitle) {
            html += `<p class="text-sm text-spa-accent mb-3 font-semibold">${subtitle}</p>`;
        }

        if (description) {
            html += `<p class="text-xs text-spa-accent/70 mb-4">${description}</p>`;
        }

        if (column.cta) {
            const ctaLabel = this.getText(column.cta.label);
            const ctaClass = column.cta.className || 'btn btn-primary btn-sm';
            html += `<a href="${column.cta.href}" class="${ctaClass}">${ctaLabel}</a>`;
        }

        html += `</div>`;
        return html;
    }

    /**
     * Render featured box within column (Services menu pattern)
     */
    private renderFeaturedBox(featured: FeatureBox): string {
        const title = this.getText(featured.title);
        const subtitle = featured.subtitle ? this.getText(featured.subtitle) : '';
        const description = this.getText(featured.description);
        const className = featured.className || '';

        let html = `<div class="${className}">`;

        if (title) {
            html += `<h4 class="megamenu-column-title">${title}</h4>`;
        }

        if (subtitle) {
            html += `<p class="text-sm text-spa-accent mb-3 font-medium">${subtitle}</p>`;
        }

        if (description) {
            html += `<p class="text-xs text-spa-accent/70 mb-4">${description}</p>`;
        }

        if (featured.cta) {
            const ctaLabel = this.getText(featured.cta.label);
            const ctaClass = featured.cta.className || 'btn btn-primary btn-sm';
            html += `<a href="${featured.cta.href}" class="${ctaClass} mb-3">${ctaLabel}</a>`;
        }

        // Additional links (Services menu pattern)
        if (featured.links && featured.links.length > 0) {
            html += `<div class="border-t border-spa-primary/20 pt-3 mt-3">`;
            featured.links.forEach(link => {
                const linkLabel = this.getText(link.label);
                const icon = link.icon || 'arrow_forward';
                html += `
                    <a href="${link.href}" class="text-sm text-spa-primary hover:underline flex items-center gap-1 mt-2">
                        <i class="material-icons text-base">${icon}</i>
                        ${linkLabel}
                    </a>
                `;
            });
            html += `</div>`;
        }

        html += `</div>`;
        return html;
    }

    /**
     * Initialize menu rendering
     */
    async init(containerSelector: string): Promise<void> {
        await this.loadMenuData();

        if (!this.menuData) {
            console.error('Menu data not loaded');
            return;
        }

        const containers = document.querySelectorAll<HTMLElement>(containerSelector);
        containers.forEach(container => {
            container.innerHTML = this.renderNavItems();
        });
    }

    /**
     * Change language and re-render menu
     */
    setLanguage(lang: Language): void {
        console.log('[MenuRenderer] setLanguage called - OLD:', this.language, '→ NEW:', lang);

        // Update language
        this.language = lang;

        // Verify language was updated
        console.log('[MenuRenderer] Language updated to:', this.language);

        // Re-render if menu is already initialized
        const containers = document.querySelectorAll<HTMLElement>('[data-menu-container]');
        console.log('[MenuRenderer] Found', containers.length, 'menu containers');

        if (containers.length > 0) {
            containers.forEach((container, index) => {
                console.log(`[MenuRenderer] Re-rendering menu #${index + 1} in language:`, this.language);
                const newHTML = this.renderNavItems();
                console.log(`[MenuRenderer] Generated HTML length:`, newHTML.length);
                container.innerHTML = newHTML;
            });
            console.log('[MenuRenderer] ✅ All menus re-rendered successfully in', this.language);
        } else {
            console.warn('[MenuRenderer] ⚠️ No menu containers found with [data-menu-container]');
        }
    }

    /**
     * Export menu data for Next.js/Headless CMS
     */
    exportForNextJS(): { menuData: MenuData | null; navigation: NavItem[]; meta: Record<string, any> } {
        return {
            menuData: this.menuData,
            navigation: this.menuData?.mainNav || [],
            meta: this.menuData?.meta || {}
        };
    }
}

// ========================================
// GLOBAL EXPORTS
// ========================================

// Make MenuRenderer globally accessible
window.MenuRenderer = MenuRenderer as any;

// Export for module usage
export default MenuRenderer;
export { MenuRenderer };
