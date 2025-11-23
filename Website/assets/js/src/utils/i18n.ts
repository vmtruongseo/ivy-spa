/**
 * IVY SPA - Universal i18n System (TypeScript)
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
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Language, TranslationObject } from '../../types/i18n.js';

// ========================================
// TYPES
// ========================================

interface I18nConfig {
  defaultLanguage: Language;
  fallbackLanguage: Language;
  supportedLanguages: Language[];
  storageKey: string;
  translationsPath: string;
  debug: boolean;
}

interface TranslationOptions {
  lang?: Language;
  namespace?: string;
  [key: string]: any; // For variable interpolation
}

interface PluralTranslation {
  zero?: string;
  one?: string;
  other?: string;
}

type LanguageChangeCallback = (lang: Language) => void;

// ========================================
// MAIN CLASS
// ========================================

class I18n {
  private static instance: I18n | null = null;
  
  private config!: I18nConfig;
  private currentLanguage!: Language;
  private translations!: Record<string, TranslationObject>;
  private listeners!: Set<LanguageChangeCallback>;
  private loadingPromises!: Map<string, Promise<TranslationObject>>;
  private _missingTranslationsLogged!: Set<string>;

  constructor(config: Partial<I18nConfig> = {}) {
    // Singleton pattern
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
    this._missingTranslationsLogged = new Set();

    I18n.instance = this;
  }

  /**
   * Load language preference from localStorage
   */
  private loadLanguageFromStorage(): Language | null {
    try {
      const stored = localStorage.getItem(this.config.storageKey);
      if (stored && this.config.supportedLanguages.includes(stored as Language)) {
        return stored as Language;
      }
      return null;
    } catch (e) {
      this.log('Failed to load language from storage:', e);
      return null;
    }
  }

  /**
   * Save language preference to localStorage
   */
  private saveLanguageToStorage(lang: Language): void {
    try {
      localStorage.setItem(this.config.storageKey, lang);
    } catch (e) {
      this.log('Failed to save language to storage:', e);
    }
  }

  /**
   * Load translations for a specific language
   */
  async loadTranslations(lang: Language, namespace: string = 'common'): Promise<TranslationObject> {
    const key = `${lang}_${namespace}`;
    
    // Return cached translations if available
    const cached = this.translations[key];
    if (cached) {
      return cached;
    }

    // Return existing promise if already loading
    const loading = this.loadingPromises.get(key);
    if (loading) {
      return loading;
    }

    // Load translations
    const promise = this.fetchTranslations(lang, namespace);
    this.loadingPromises.set(key, promise);

    try {
      const data = await promise;
      this.translations[key] = data[lang as keyof typeof data] || data;
      this.loadingPromises.delete(key);
      const result = this.translations[key];
      if (!result) {
        throw new Error(`Failed to load translations for ${lang}/${namespace}`);
      }
      return result;
    } catch (error) {
      this.log(`Failed to load translations for ${lang}/${namespace}:`, error);
      this.loadingPromises.delete(key);
      throw error;
    }
  }

  /**
   * Fetch translations from server
   */
  private async fetchTranslations(lang: Language, namespace: string): Promise<any> {
    const baseUrl = (window as any).BASE_URL || '';
    // Add cache busting with timestamp
    const timestamp = new Date().getTime();
    const url = `${baseUrl}${this.config.translationsPath}${namespace}.json?v=${timestamp}`;
    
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
      console.log('[i18n.fetchTranslations] Has language key?', lang, ':', !!(data as any)[lang]);
      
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
  t(key: string, options: TranslationOptions = {}): string {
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
    let value: any = translations;
    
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

    return typeof value === 'string' ? value : key;
  }

  /**
   * Interpolate variables in translation string
   * Supports: {{var}}, {var}, %var%
   */
  private interpolate(text: string, variables: Record<string, any>): string {
    return text.replace(/\{\{(\w+)\}\}|\{(\w+)\}|%(\w+)%/g, (match, p1, p2, p3) => {
      const key = p1 || p2 || p3;
      return variables[key] !== undefined ? String(variables[key]) : match;
    });
  }

  /**
   * Plural support
   */
  tp(key: string, count: number, options: TranslationOptions = {}): string {
    const translation = this.t(key, options);
    
    // Try to parse as PluralTranslation if it looks like an object
    try {
      const parsed = typeof translation === 'string' ? JSON.parse(translation) : translation;
      
      if (typeof parsed === 'object' && parsed !== null) {
        const plural = parsed as PluralTranslation;
        if (count === 0 && plural.zero) return plural.zero;
        if (count === 1 && plural.one) return plural.one;
        if (plural.other) return this.interpolate(plural.other, { count });
      }
    } catch (e) {
      // Not a JSON object, treat as string
    }
    
    return this.interpolate(translation, { count });
  }

  /**
   * Change current language
   */
  async changeLanguage(lang: Language): Promise<boolean> {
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
      console.log('[i18n.changeLanguage] Notified', this.listeners.size, 'listeners');
      
      // Dispatch custom event
      this.dispatchLanguageChangeEvent(lang);
      console.log('[i18n.changeLanguage] Dispatched language change event');
      
      this.log(`Language changed to: ${lang}`);
      return true;
    } catch (error) {
      this.log(`Failed to change language to ${lang}:`, error);
      console.error('[i18n.changeLanguage] ERROR:', error);
      console.error('[i18n.changeLanguage] Stack:', (error as Error).stack);
      return false;
    }
  }

  /**
   * Subscribe to language changes
   */
  subscribe(callback: LanguageChangeCallback): () => void {
    if (typeof callback === 'function') {
      this.listeners.add(callback);
      return () => this.listeners.delete(callback);
    }
    return () => {};
  }

  /**
   * Notify all subscribers
   */
  private notifyListeners(lang: Language): void {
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
  private dispatchLanguageChangeEvent(lang: Language): void {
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
  getLanguage(): Language {
    return this.currentLanguage;
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages(): Language[] {
    return this.config.supportedLanguages;
  }

  /**
   * Initialize i18n system
   */
  async init(namespace: string = 'common'): Promise<boolean> {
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
  isReady(): boolean {
    const key = `${this.currentLanguage}_common`;
    return !!this.translations[key];
  }

  /**
   * Debug logging
   */
  private log(...args: any[]): void {
    if (this.config.debug) {
      console.log('[i18n]', ...args);
    }
  }

  /**
   * Update DOM elements with data-i18n attribute
   */
  updateDOM(): void {
    // Update text content with data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    
    elements.forEach(el => {
      if (!(el instanceof HTMLElement)) return;
      
      const key = el.getAttribute('data-i18n');
      const attr = el.getAttribute('data-i18n-attr');
      
      if (!key) return;
      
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
      if (!(el instanceof HTMLElement)) return;
      
      const key = el.getAttribute('data-i18n-placeholder');
      
      if (!key) return;
      
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        el.setAttribute('placeholder', translation);
      }
    });
  }

  /**
   * Auto-update DOM on language change
   */
  enableAutoUpdate(): void {
    this.subscribe(() => this.updateDOM());
    this.updateDOM(); // Initial update
  }
}

// ========================================
// GLOBAL WINDOW EXTENSIONS
// ========================================

// Window.i18n already declared in types/global.d.ts
// Window.BASE_URL already declared in types/global.d.ts

// ========================================
// EXPORTS & INITIALIZATION
// ========================================

// Export for ES6 modules
export default I18n;
export { I18n };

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
