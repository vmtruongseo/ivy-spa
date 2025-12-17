import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'CAD', locale: string = 'en-CA', decimalPlaces?: number): string {
  // Map common currencies to locales if needed, or let the user pass both
  const localeMap: Record<string, string> = {
    'VND': 'vi-VN',
    'USD': 'en-US',
    'CAD': 'en-CA',
    'EUR': 'de-DE', // Example
  };

  const finalLocale = localeMap[currency] || locale;

  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currency,
  };

  if (decimalPlaces !== undefined) {
    options.minimumFractionDigits = decimalPlaces;
    options.maximumFractionDigits = decimalPlaces;
  }

  const formatted = new Intl.NumberFormat(finalLocale, options).format(amount);

  // Add space between symbol and amount for better readability (e.g. CA$ 100.00)
  // This regex finds a non-digit prefix (symbol) followed immediately by a digit
  return formatted.replace(/^(\D+)(\d)/, '$1 $2');
}

export const getLocalizedName = (obj: any): string | null => {
    if (!obj) return null;
    if (Array.isArray(obj)) {
        return obj.map(item => getLocalizedName(item)).filter(Boolean).join(', ');
    }
    if (typeof obj.name === 'string') return obj.name;
    if (typeof obj.name === 'object' && obj.name?.vi) return obj.name.vi;
    if (typeof obj.name === 'object' && obj.name?.en) return obj.name.en;
    return null;
};
