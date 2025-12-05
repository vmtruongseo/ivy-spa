'use client'

import { useEffect, useState } from 'react'
import { formatCurrency, formatCompactCurrency, getCurrencyFormatter, type CurrencySettings } from '@/lib/currency'

/**
 * React Hook to access currency settings from FinanceSettings global
 * 
 * @returns Currency settings and formatter functions
 * 
 * @example
 * ```tsx
 * function PriceDisplay({ amount }: { amount: number }) {
 *   const { formatPrice, settings, isLoading } = useCurrency();
 * 
 *   if (isLoading) return <Skeleton />;
 * 
 *   return <div>{formatPrice(amount)}</div>;
 * }
 * ```
 */
export function useCurrency() {
  const [settings, setSettings] = useState<CurrencySettings | null>(null);
  const [locale, setLocale] = useState<string>('en-CA');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/globals/finance-settings');
        
        if (!response.ok) {
          throw new Error('Failed to fetch finance settings');
        }

        const data = await response.json();
        
        setSettings({
          code: data.currency?.code || 'CAD',
          symbol: data.currency?.symbol || '$',
          decimalPlaces: data.currency?.decimalPlaces ?? 0,
        });
        
        setLocale(data.locale || 'en-CA');
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching currency settings:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        
        // Fallback to defaults
        setSettings({ code: 'CAD', symbol: '$', decimalPlaces: 2 });
        setLocale('en-CA');
        setIsLoading(false);
      }
    }

    fetchSettings();
  }, []);

  // Formatter functions
  const formatPrice = (amount: number) => {
    if (!settings) return '';
    return formatCurrency(amount, settings, { locale });
  };

  const formatCompact = (amount: number) => {
    if (!settings) return '';
    return formatCompactCurrency(amount, settings, locale);
  };

  const getFormatter = () => {
    if (!settings) return () => '';
    return getCurrencyFormatter(settings, locale);
  };

  return {
    settings,
    locale,
    isLoading,
    error,
    formatPrice,
    formatCompact,
    getFormatter,
  };
}
