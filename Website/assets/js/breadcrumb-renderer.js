/**
 * Breadcrumb Renderer with i18n Support
 * 
 * Dynamically renders breadcrumb navigation with multi-language support
 * 
 * @class BreadcrumbRenderer
 * @example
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
 */

class BreadcrumbRenderer {
  /**
   * @param {Object} config - Configuration object
   * @param {string} config.containerId - ID of container element
   * @param {Array<Object>} config.items - Breadcrumb items
   * @param {string} [config.items[].label] - Translation key or plain text
   * @param {string} [config.items[].href] - Link URL (null for current page)
   * @param {string} [config.items[].icon] - Material icon name (optional)
   */
  constructor(config) {
    this.containerId = config.containerId || 'breadcrumb';
    this.items = config.items || [];
    this.language = this.getCurrentLanguage();
    this.container = null;
    
    // Subscribe to language changes
    if (window.i18n && typeof window.i18n.subscribe === 'function') {
      window.i18n.subscribe((lang) => {
        this.language = lang;
        this.render();
      });
    }
  }

  /**
   * Get current language from i18n system or localStorage
   * @returns {string} Current language code
   */
  getCurrentLanguage() {
    if (window.i18n && typeof window.i18n.getCurrentLanguage === 'function') {
      return window.i18n.getCurrentLanguage();
    }
    return localStorage.getItem('language') || 'vi';
  }

  /**
   * Get translated text for a label
   * @param {string} label - Translation key or plain text
   * @returns {string} Translated text
   */
  getText(label) {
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
   * @param {Object} item - Breadcrumb item
   * @param {number} index - Item index
   * @returns {string} HTML string
   */
  createItem(item, index) {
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
  render() {
    // Get container
    this.container = document.getElementById(this.containerId);
    
    if (!this.container) {
      console.warn(`[BreadcrumbRenderer] Container #${this.containerId} not found`);
      return;
    }

    // Find breadcrumb list element
    let breadcrumbList = this.container.querySelector('.breadcrumb-list');
    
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
   * @param {Array<Object>} newItems - New breadcrumb items
   */
  setItems(newItems) {
    this.items = newItems;
    this.render();
  }

  /**
   * Add breadcrumb item
   * @param {Object} item - Breadcrumb item to add
   */
  addItem(item) {
    this.items.push(item);
    this.render();
  }

  /**
   * Update language and re-render
   * @param {string} lang - Language code
   */
  updateLanguage(lang) {
    this.language = lang;
    this.render();
  }

  /**
   * Destroy breadcrumb instance
   */
  destroy() {
    if (this.container) {
      const breadcrumbList = this.container.querySelector('.breadcrumb-list');
      if (breadcrumbList) {
        breadcrumbList.innerHTML = '';
      }
    }
  }
}

// Export for ES6 modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BreadcrumbRenderer;
}

// Global export for browser
if (typeof window !== 'undefined') {
  window.BreadcrumbRenderer = BreadcrumbRenderer;
}

export default BreadcrumbRenderer;
