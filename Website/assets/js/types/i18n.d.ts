/**
 * i18n System Type Definitions
 * Language switching and translation management
 */

export type Language = 'vi' | 'en';

export interface TranslationObject {
  [key: string]: string | TranslationObject;
}

export interface Translations {
  vi: TranslationObject;
  en: TranslationObject;
}

export interface I18nConfig {
  defaultLanguage: Language;
  supportedLanguages: Language[];
  fallbackLanguage: Language;
  storageKey: string;
}

export interface I18nSystem {
  currentLanguage: Language;
  translations: Translations;
  t: (key: string, fallback?: string) => string;
  switchLanguage: (lang: Language) => void;
  init: () => Promise<void>;
  loadTranslations: (lang: Language) => Promise<TranslationObject>;
}
