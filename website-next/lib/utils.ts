import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
