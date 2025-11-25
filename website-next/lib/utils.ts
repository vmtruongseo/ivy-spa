import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'CAD', locale: string = 'en-CA'): string {
  // Map common currencies to locales if needed, or let the user pass both
  const localeMap: Record<string, string> = {
    'VND': 'vi-VN',
    'USD': 'en-US',
    'CAD': 'en-CA',
    'EUR': 'de-DE', // Example
  };

  const finalLocale = localeMap[currency] || locale;

  return new Intl.NumberFormat(finalLocale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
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
