'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { formatCurrency as formatCurrencyUtil } from '@/lib/utils';

interface CurrencySettings {
  code: string;
  symbol: string;
  locale?: string;
  decimalPlaces?: number;
}

interface CurrencyContextType {
  settings: CurrencySettings;
  format: (amount: number) => string;
}

const defaultSettings: CurrencySettings = {
  code: 'CAD',
  symbol: '$',
  locale: 'en-CA',
  decimalPlaces: 2,
};

const CurrencyContext = createContext<CurrencyContextType>({
  settings: defaultSettings,
  format: (amount) => formatCurrencyUtil(amount, defaultSettings.code, defaultSettings.locale, defaultSettings.decimalPlaces),
});

export function CurrencyProvider({ 
  children, 
  initialSettings 
}: { 
  children: ReactNode; 
  initialSettings?: any 
}) {
  const settings: CurrencySettings = {
    code: initialSettings?.currency?.code || defaultSettings.code,
    symbol: initialSettings?.currency?.symbol || defaultSettings.symbol,
    locale: initialSettings?.currency?.code === 'VND' ? 'vi-VN' : 
            initialSettings?.currency?.code === 'USD' ? 'en-US' : 'en-CA',
    decimalPlaces: initialSettings?.currency?.decimalPlaces !== undefined 
      ? Number(initialSettings.currency.decimalPlaces) 
      : defaultSettings.decimalPlaces,
  };

  const format = (amount: number) => {
    return formatCurrencyUtil(amount, settings.code, settings.locale, settings.decimalPlaces);
  };

  return (
    <CurrencyContext.Provider value={{ settings, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
