/**
 * IVY SPA - Universal i18n System
 * 
 * Compatible with:
 * - Vanilla JS (Static HTML)
 * - React/Next.js
 * - WordPress Headless
 * - Node.js/Express
 * - Vite/Vue/Angular
 * 
 * Features:
 * - Singleton pattern for global access
 * - LocalStorage persistence
 * - Event-driven updates
 * - Nested key support (dot notation)
 * - Pluralization support
 * - Variable interpolation
 * - Lazy loading translations
 * 
 * @version 1.0.0
 * @author IVY Beauty Spa
 */

class I18n {
    constructor(config = {}) {
        if (I18n.instance) {
            return I18n.instance;
        }

        this.config = {
            defaultLanguage: 'vi',
            fallbackLanguage: 'vi',
            supportedLanguages: ['vi', 'en'],
            storageKey: 'ivy_language',
            translationsPath: '/assets/data/translations/',
            debug: false,
            ...config
        };

        this.currentLanguage = this.loadLanguageFromStorage() || this.config.defaultLanguage;
        this.translations = {};
        this.listeners = new Set();
        this.loadingPromises = new Map();

        I18n.instance = this;
    }

    /**
     * Load language preference from localStorage
     */
    loadLanguageFromStorage() {
        try {
            return localStorage.getItem(this.config.storageKey);
        } catch (e) {
            this.log('Failed to load language from storage:', e);
            return null;
        }
    }

    /**
     * Save language preference to localStorage
     */
    saveLanguageToStorage(lang) {
        try {
            localStorage.setItem(this.config.storageKey, lang);
        } catch (e) {
            this.log('Failed to save language to storage:', e);
        }
    }

    /**
     * Load translations for a specific language
     */
    async loadTranslations(lang, namespace = 'common') {
        const key = `${lang}_${namespace}`;
        
        // Return cached translations if available
        if (this.translations[key]) {
            return this.translations[key];
        }

        // Return existing promise if already loading
        if (this.loadingPromises.has(key)) {
            return this.loadingPromises.get(key);
        }

        // Load translations
        const promise = this.fetchTranslations(lang, namespace);
        this.loadingPromises.set(key, promise);

        try {
            const data = await promise;
            this.translations[key] = data[lang] || data;
            this.loadingPromises.delete(key);
            return this.translations[key];
        } catch (error) {
            this.log(`Failed to load translations for ${lang}/${namespace}:`, error);
            this.loadingPromises.delete(key);
            throw error;
        }
    }

    /**
     * Fetch translations from server
     */
    async fetchTranslations(lang, namespace) {
        const baseUrl = window.BASE_URL || '';
        const url = `${baseUrl}${this.config.translationsPath}${namespace}.json`;
        
        console.log('[i18n.fetchTranslations] Fetching:', url);
        console.log('[i18n.fetchTranslations] For language:', lang, 'namespace:', namespace);
        
        try {
            const response = await fetch(url);
            console.log('[i18n.fetchTranslations] Response status:', response.status, response.statusText);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            console.log('[i18n.fetchTranslations] Loaded data:', data);
            console.log('[i18n.fetchTranslations] Has language key?', lang, ':', !!data[lang]);
            
            return data;
        } catch (error) {
            this.log(`Failed to fetch ${url}:`, error);
            console.error('[i18n.fetchTranslations] ERROR fetching:', url, error);
            throw error;
        }
    }

    /**
     * Get translation by key (supports dot notation)
     */
    t(key, options = {}) {
        const { lang = this.currentLanguage, namespace = 'common', ...variables } = options;
        const translationKey = `${lang}_${namespace}`;
        
        // Get translation object
        let translations = this.translations[translationKey];
        
        // If translations not loaded, try fallback language
        if (!translations && lang !== this.config.fallbackLanguage) {
            const fallbackKey = `${this.config.fallbackLanguage}_${namespace}`;
            translations = this.translations[fallbackKey];
            
            if (translations) {
                // Only log once per key to avoid spam
                if (!this._missingTranslationsLogged) {
                    this._missingTranslationsLogged = new Set();
                }
                if (!this._missingTranslationsLogged.has(translationKey)) {
                    this.log(`Using fallback language for ${lang}/${namespace}`);
                    this._missingTranslationsLogged.add(translationKey);
                }
            }
        }
        
        if (!translations) {
            // Only log once per key to avoid spam
            if (!this._missingTranslationsLogged) {
                this._missingTranslationsLogged = new Set();
            }
            if (!this._missingTranslationsLogged.has(translationKey)) {
                this.log(`Translations not loaded for ${lang}/${namespace}`);
                this._missingTranslationsLogged.add(translationKey);
            }
            return key;
        }

        // Navigate nested object using dot notation
        const keys = key.split('.');
        let value = translations;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                // Fallback to key if not found
                this.log(`Translation not found: ${key} (${lang}/${namespace})`);
                return key;
            }
        }

        // Handle string interpolation
        if (typeof value === 'string' && Object.keys(variables).length > 0) {
            return this.interpolate(value, variables);
        }

        return value;
    }

    /**
     * Interpolate variables in translation string
     * Supports: {{var}}, {var}, %var%
     */
    interpolate(text, variables) {
        return text.replace(/\{\{(\w+)\}\}|\{(\w+)\}|%(\w+)%/g, (match, p1, p2, p3) => {
            const key = p1 || p2 || p3;
            return variables[key] !== undefined ? variables[key] : match;
        });
    }

    /**
     * Plural support
     */
    tp(key, count, options = {}) {
        const translation = this.t(key, options);
        
        if (typeof translation === 'object') {
            if (count === 0 && translation.zero) return translation.zero;
            if (count === 1 && translation.one) return translation.one;
            if (translation.other) return this.interpolate(translation.other, { count });
        }
        
        return this.interpolate(translation, { count });
    }

    /**
     * Change current language
     */
    async changeLanguage(lang) {
        console.log('[i18n.changeLanguage] Called with lang:', lang);
        console.log('[i18n.changeLanguage] Current language:', this.currentLanguage);
        console.log('[i18n.changeLanguage] Supported languages:', this.config.supportedLanguages);
        
        if (!this.config.supportedLanguages.includes(lang)) {
            this.log(`Language ${lang} not supported`);
            console.error('[i18n.changeLanguage] Language not supported:', lang);
            return false;
        }

        if (lang === this.currentLanguage) {
            console.log('[i18n.changeLanguage] Same language, skipping change');
            return true;
        }

        try {
            console.log('[i18n.changeLanguage] Loading translations for:', lang, 'common');
            // Load translations if not already loaded
            await this.loadTranslations(lang, 'common');
            console.log('[i18n.changeLanguage] Translations loaded successfully');
            
            this.currentLanguage = lang;
            console.log('[i18n.changeLanguage] Set currentLanguage to:', lang);
            
            this.saveLanguageToStorage(lang);
            console.log('[i18n.changeLanguage] Saved to localStorage');
            
            // Notify all listeners
            this.notifyListeners(lang);
            console.log('[i18n.changeLanguage] Notified', this.listeners.length, 'listeners');
            
            // Dispatch custom event
            this.dispatchLanguageChangeEvent(lang);
            console.log('[i18n.changeLanguage] Dispatched language change event');
            
            this.log(`Language changed to: ${lang}`);
            return true;
        } catch (error) {
            this.log(`Failed to change language to ${lang}:`, error);
            console.error('[i18n.changeLanguage] ERROR:', error);
            console.error('[i18n.changeLanguage] Stack:', error.stack);
            return false;
        }
    }

    /**
     * Subscribe to language changes
     */
    subscribe(callback) {
        if (typeof callback === 'function') {
            this.listeners.add(callback);
            return () => this.listeners.delete(callback);
        }
    }

    /**
     * Notify all subscribers
     */
    notifyListeners(lang) {
        this.listeners.forEach(callback => {
            try {
                callback(lang);
            } catch (e) {
                this.log('Listener error:', e);
            }
        });
    }

    /**
     * Dispatch custom DOM event
     */
    dispatchLanguageChangeEvent(lang) {
        if (typeof window !== 'undefined') {
            // Dispatch both event names for backward compatibility
            window.dispatchEvent(new CustomEvent('languagechange', {
                detail: { language: lang }
            }));
            window.dispatchEvent(new CustomEvent('languageChanged', {
                detail: { language: lang }
            }));
        }
    }

    /**
     * Get current language
     */
    getLanguage() {
        return this.currentLanguage;
    }

    /**
     * Get supported languages
     */
    getSupportedLanguages() {
        return this.config.supportedLanguages;
    }

    /**
     * Initialize i18n system
     */
    async init(namespace = 'common') {
        try {
            await this.loadTranslations(this.currentLanguage, namespace);
            
            // Load fallback language if different
            if (this.currentLanguage !== this.config.fallbackLanguage) {
                await this.loadTranslations(this.config.fallbackLanguage, namespace);
            }
            
            this.log('i18n initialized successfully');
            
            // Dispatch i18nReady event for components waiting for translations
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('i18nReady', {
                    detail: { language: this.currentLanguage }
                }));
                console.log('[i18n] Dispatched i18nReady event');
            }
            
            return true;
        } catch (error) {
            this.log('Failed to initialize i18n:', error);
            return false;
        }
    }
    
    /**
     * Check if i18n is ready
     */
    isReady() {
        const key = `${this.currentLanguage}_common`;
        return !!this.translations[key];
    }

    /**
     * Debug logging
     */
    log(...args) {
        if (this.config.debug) {
            console.log('[i18n]', ...args);
        }
    }

    /**
     * Update DOM elements with data-i18n attribute
     */
    updateDOM() {
        // Update text content with data-i18n
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            const attr = el.getAttribute('data-i18n-attr');
            const translation = this.t(key);
            
            if (attr) {
                // Update attribute (e.g., placeholder, title)
                el.setAttribute(attr, translation);
            } else {
                // Update text content
                el.textContent = translation;
            }
        });
        
        // Update placeholders with data-i18n-placeholder
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        
        placeholderElements.forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const translation = this.t(key);
            
            if (translation && translation !== key) {
                el.setAttribute('placeholder', translation);
            }
        });
    }

    /**
     * Auto-update DOM on language change
     */
    enableAutoUpdate() {
        this.subscribe(() => this.updateDOM());
        this.updateDOM(); // Initial update
    }
}

// Export for different module systems

// CommonJS (Node.js)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = I18n;
}

// Global (Browser)
if (typeof window !== 'undefined') {
    window.I18n = I18n;
    
    // Create global instance
    window.i18n = new I18n({
        debug: true
    });
    
    // Auto-initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.i18n.init().then(() => {
                window.i18n.enableAutoUpdate();
            });
        });
    } else {
        window.i18n.init().then(() => {
            window.i18n.enableAutoUpdate();
        });
    }
}

// ES6 Module export (must be at the end, won't execute in browser <script> tags)
// Uncomment if using with import statement:
// export default I18n;
