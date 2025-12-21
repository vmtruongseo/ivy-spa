import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export interface FinanceSettings {
    accountingMode: 'easy' | 'professional';
    currency: {
        code: string;
        symbol: string;
        decimalPlaces: number;
    };
    locale: string;
    tax: {
        enableTax: boolean;
        taxName: string;
        taxRate: number;
        taxIncludedInPrice: boolean;
    };
}

export function useFinanceSettings() {
    const { data, error, isLoading } = useSWR<FinanceSettings>('/api/globals/finance-settings', fetcher);

    return {
        settings: data,
        isLoading,
        error,
        // Convenient helpers
        currencyCode: data?.currency?.code,
        currencySymbol: data?.currency?.symbol,
        locale: data?.locale,
    };
}
