/**
 * Currency Formatting Utilities
 * 
 * NEVER hardcode currency codes or symbols.
 * Always fetch from FinanceSettings global.
 */

export interface CurrencySettings {
  code: string;
  symbol: string;
  decimalPlaces: number;
}

export interface FormatOptions {
  locale?: string;
  showSymbol?: boolean;
  showCode?: boolean;
}

/**
 * Format a number as currency using global settings
 * 
 * @param amount - The amount to format
 * @param settings - Currency settings from FinanceSettings global
 * @param options - Additional formatting options
 * @returns Formatted currency string
 * 
 * @example
 * ```ts
 * // VND (0 decimals)
 * formatCurrency(1000000, { code: 'VND', symbol: '₫', decimalPlaces: 0 })
 * // => "1,000,000 ₫"
 * 
 * // CAD (2 decimals)
 * formatCurrency(1234.56, { code: 'CAD', symbol: '$', decimalPlaces: 2 })
 * // => "$1,234.56"
 * ```
 */
export function formatCurrency(
  amount: number,
  settings: CurrencySettings,
  options: FormatOptions = {}
): string {
  const {
    locale = 'en-CA',
    showSymbol = true,
    showCode = false,
  } = options;

  const { code, symbol, decimalPlaces } = settings;

  // Format the number with Intl.NumberFormat
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(amount);

  // Build currency string
  if (showSymbol && showCode) {
    return `${symbol}${formatted} ${code}`;
  } else if (showSymbol) {
    // VND: suffix, CAD/USD: prefix
    if (code === 'VND') {
      return `${formatted} ${symbol}`;
    }
    return `${symbol} ${formatted}`;
  } else if (showCode) {
    return `${formatted} ${code}`;
  }

  return formatted;
}

/**
 * Parse a currency string to a number
 * 
 * @param value - Currency string (e.g., "$1,234.56" or "1.000.000 ₫")
 * @returns Parsed number
 */
export function parseCurrency(value: string): number {
  // Remove all non-numeric characters except decimal point and minus
  const cleaned = value.replace(/[^\d.-]/g, '');
  return parseFloat(cleaned) || 0;
}

/**
 * Get currency formatter function from settings
 * 
 * @param settings - Currency settings from FinanceSettings global
 * @param locale - Locale for number formatting
 * @returns Formatter function
 * 
 * @example
 * ```tsx
 * const formatPrice = getCurrencyFormatter(financeSettings.currency, 'en-CA');
 * <div>{formatPrice(1000)}</div>
 * ```
 */
export function getCurrencyFormatter(
  settings: CurrencySettings,
  locale: string = 'en-CA'
) {
  return (amount: number, options: Omit<FormatOptions, 'locale'> = {}) => {
    return formatCurrency(amount, settings, { ...options, locale });
  };
}

/**
 * Format currency for display in tables/lists (compact)
 */
export function formatCompactCurrency(
  amount: number,
  settings: CurrencySettings,
  locale: string = 'en-CA'
): string {
  const { code, symbol, decimalPlaces } = settings;

  // For amounts >= 1 million, use compact notation
  if (Math.abs(amount) >= 1_000_000) {
    const formatted = new Intl.NumberFormat(locale, {
      notation: 'compact',
      compactDisplay: 'short',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(amount);

    if (code === 'VND') {
      return `${formatted} ${symbol}`;
    }
    return `${symbol}${formatted}`;
  }

  // Otherwise use normal formatting
  return formatCurrency(amount, settings, { locale });
}

/**
 * Get default currency settings for a currency code
 * (Fallback when FinanceSettings is not available)
 */
export function getDefaultCurrencySettings(code: string): CurrencySettings {
  switch (code) {
    case 'VND':
      return { code: 'VND', symbol: '₫', decimalPlaces: 0 };
    case 'USD':
      return { code: 'USD', symbol: '$', decimalPlaces: 2 };
    case 'CAD':
    default:
      return { code: 'CAD', symbol: '$', decimalPlaces: 2 };
  }
}
