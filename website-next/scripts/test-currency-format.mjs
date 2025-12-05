/**
 * Currency System Usage Examples
 * 
 * Run: node website-next/scripts/test-currency-format.mjs
 */

// Inline implementation for demo
function formatCurrency(amount, settings, options = {}) {
  const { locale = 'en-CA', showSymbol = true, showCode = false } = options;
  const { code, symbol, decimalPlaces } = settings;

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(amount);

  if (showSymbol && showCode) {
    return `${symbol}${formatted} ${code}`;
  } else if (showSymbol) {
    if (code === 'VND') {
      return `${formatted} ${symbol}`;
    }
    return `${symbol}${formatted}`;
  } else if (showCode) {
    return `${formatted} ${code}`;
  }

  return formatted;
}

function formatCompactCurrency(amount, settings, locale = 'en-CA') {
  const { code, symbol } = settings;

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

  return formatCurrency(amount, settings, { locale });
}

// Example 1: Server Component Pattern (Recommended)
console.log('\n=== EXAMPLE 1: Server Component ===\n');

const serverExample = `
import { getPayloadClient } from '@/lib/payload';
import { formatCurrency } from '@/lib/currency';

export default async function PriceList() {
  const payload = await getPayloadClient();
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' });
  
  const services = await payload.find({ collection: 'services' });
  
  return (
    <div>
      {services.docs.map(service => (
        <div key={service.id}>
          <h3>{service.name}</h3>
          <p>Price: {formatCurrency(service.price, financeSettings.currency, {
            locale: financeSettings.locale
          })}</p>
        </div>
      ))}
    </div>
  );
}
`;

console.log(serverExample);

// Example 2: Client Component with Hook
console.log('\n=== EXAMPLE 2: Client Component ===\n');

const clientExample = `
'use client';
import { useCurrency } from '@/hooks/useCurrency';

function Cart({ items }) {
  const { formatPrice, settings, isLoading } = useCurrency();
  
  if (isLoading) return <div>Loading...</div>;
  
  const total = items.reduce((sum, item) => sum + item.price, 0);
  
  return (
    <div>
      <h2>Shopping Cart</h2>
      {items.map(item => (
        <div key={item.id}>
          {item.name}: {formatPrice(item.price)}
        </div>
      ))}
      <div className="total">
        Total: {formatPrice(total)}
      </div>
      <p>Currency: {settings.code} ({settings.decimalPlaces} decimals)</p>
    </div>
  );
}
`;

console.log(clientExample);

// Example 3: Manual Formatting
console.log('\n=== EXAMPLE 3: Manual Formatting ===\n');

// VND settings (0 decimals)
const vndSettings = {
  code: 'VND',
  symbol: '₫',
  decimalPlaces: 0
};

// CAD settings (2 decimals)
const cadSettings = {
  code: 'CAD',
  symbol: '$',
  decimalPlaces: 2
};

console.log('VND Examples:');
console.log('  1,000,000 VND:', formatCurrency(1000000, vndSettings, { locale: 'vi-VN' }));
console.log('  500,000 VND:', formatCurrency(500000, vndSettings, { locale: 'vi-VN' }));
console.log('  1.5M VND (compact):', formatCompactCurrency(1500000, vndSettings, 'vi-VN'));

console.log('\nCAD Examples:');
console.log('  $1,234.56:', formatCurrency(1234.56, cadSettings, { locale: 'en-CA' }));
console.log('  $99.99:', formatCurrency(99.99, cadSettings, { locale: 'en-CA' }));
console.log('  $2.5K (compact):', formatCompactCurrency(2500, cadSettings, 'en-CA'));

console.log('\nWith Currency Code:');
console.log('  VND:', formatCurrency(1000000, vndSettings, { locale: 'vi-VN', showCode: true }));
console.log('  CAD:', formatCurrency(100, cadSettings, { locale: 'en-CA', showCode: true }));

// Example 4: Different Locales
console.log('\n=== EXAMPLE 4: Locale Differences ===\n');

const amount = 1234.56;

console.log('Same amount, different locales:');
console.log('  en-CA:', formatCurrency(amount, cadSettings, { locale: 'en-CA' }));
console.log('  en-US:', formatCurrency(amount, cadSettings, { locale: 'en-US' }));
console.log('  vi-VN:', formatCurrency(amount * 25000, vndSettings, { locale: 'vi-VN' }));

console.log('\nThousand Separators:');
console.log('  en-CA (comma):', new Intl.NumberFormat('en-CA').format(1000));
console.log('  vi-VN (dot):', new Intl.NumberFormat('vi-VN').format(1000));

// Example 5: API Response Formatting
console.log('\n=== EXAMPLE 5: API Response ===\n');

const apiExample = `
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { formatCurrency } from '@/lib/currency';

export async function GET(req) {
  const payload = await getPayloadClient();
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' });
  
  const orders = await payload.find({ collection: 'orders' });
  
  const formatted = orders.docs.map(order => ({
    ...order,
    totalFormatted: formatCurrency(order.total, financeSettings.currency, {
      locale: financeSettings.locale
    }),
    subtotalFormatted: formatCurrency(order.subtotal, financeSettings.currency, {
      locale: financeSettings.locale
    })
  }));
  
  return NextResponse.json({ orders: formatted });
}
`;

console.log(apiExample);

console.log('\n=== Testing Complete ===\n');
console.log('✅ All formatting patterns demonstrated');
console.log('📖 See docs/CURRENCY-LOCALIZATION-GUIDE.md for full guide');
console.log('⚙️  Configure in /webapp/settings → Finance & Tax tab');
