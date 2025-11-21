/**
 * React Hook for i18n
 * Compatible with React, Next.js, and other React-based frameworks
 */
import { useState, useEffect, useCallback, useMemo } from 'react';

// Import the core i18n class (adjust path as needed)
import I18n from '../i18n.js';

// Create singleton instance
const i18nInstance = new I18n({
    defaultLanguage: 'vi',
    fallbackLanguage: 'vi',
    supportedLanguages: ['vi', 'en'],
    storageKey: 'ivy_language',
    translationsPath: '/assets/data/translations/',
    debug: process.env.NODE_ENV === 'development'
});

/**
 * React Hook for i18n
 * 
 * Usage:
 * ```jsx
 * const { t, language, changeLanguage, isLoading } = useI18n();
 * 
 * return (
 *   <div>
 *     <h1>{t('header.home')}</h1>
 *     <button onClick={() => changeLanguage('en')}>English</button>
 *   </div>
 * );
 * ```
 */
export function useI18n(namespace = 'common') {
    const [language, setLanguage] = useState(i18nInstance.getLanguage());
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);

    // Initialize i18n on mount
    useEffect(() => {
        let mounted = true;

        const initI18n = async () => {
            setIsLoading(true);
            try {
                await i18nInstance.init(namespace);
                if (mounted) {
                    setIsInitialized(true);
                }
            } catch (error) {
                console.error('Failed to initialize i18n:', error);
            } finally {
                if (mounted) {
                    setIsLoading(false);
                }
            }
        };

        if (!isInitialized) {
            initI18n();
        }

        return () => {
            mounted = false;
        };
    }, [namespace, isInitialized]);

    // Subscribe to language changes
    useEffect(() => {
        const unsubscribe = i18nInstance.subscribe((newLang) => {
            setLanguage(newLang);
        });

        return unsubscribe;
    }, []);

    // Translation function
    const t = useCallback((key, options = {}) => {
        return i18nInstance.t(key, { namespace, ...options });
    }, [namespace]);

    // Plural translation function
    const tp = useCallback((key, count, options = {}) => {
        return i18nInstance.tp(key, count, { namespace, ...options });
    }, [namespace]);

    // Change language function
    const changeLanguage = useCallback(async (newLang) => {
        setIsLoading(true);
        try {
            const success = await i18nInstance.changeLanguage(newLang);
            if (success) {
                setLanguage(newLang);
            }
            return success;
        } catch (error) {
            console.error('Failed to change language:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get supported languages
    const supportedLanguages = useMemo(() => {
        return i18nInstance.getSupportedLanguages();
    }, []);

    return {
        t,
        tp,
        language,
        changeLanguage,
        isLoading,
        isInitialized,
        supportedLanguages,
        i18n: i18nInstance // Expose instance for advanced usage
    };
}

/**
 * React Context Provider for i18n
 */
import { createContext, useContext } from 'react';

const I18nContext = createContext(null);

export function I18nProvider({ children, namespace = 'common' }) {
    const i18n = useI18n(namespace);

    return (
        <I18nContext.Provider value={i18n}>
            {children}
        </I18nContext.Provider>
    );
}

/**
 * Hook to use i18n from context
 */
export function useI18nContext() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18nContext must be used within I18nProvider');
    }
    return context;
}

/**
 * Higher-Order Component for i18n
 */
export function withI18n(Component, namespace = 'common') {
    return function I18nComponent(props) {
        const i18n = useI18n(namespace);
        return <Component {...props} i18n={i18n} />;
    };
}

// Export i18n instance for direct use
export { i18nInstance as i18n };
export default useI18n;
