# Currency & Localization System

**Last Updated:** December 5, 2025

## 📖 Overview

The IVY Spa platform uses a **dynamic currency system** that respects the `FinanceSettings` global configuration. This ensures consistent currency formatting across the entire application.

## 🎯 Core Principles

### ❌ NEVER Do This

```tsx
// ❌ WRONG - Hardcoded currency
<div>$1,234.56 CAD</div>
<div>1.000.000 ₫</div>

// ❌ WRONG - Manual formatting
const price = `$${amount.toFixed(2)}`;
```

### ✅ ALWAYS Do This

```tsx
// ✅ CORRECT - Server Component (fetch settings)
import { getPayloadClient } from '@/lib/payload';
import { formatCurrency } from '@/lib/currency';

export default async function PricePage() {
  const payload = await getPayloadClient();
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' });
  
  const price = formatCurrency(1234.56, financeSettings.currency);
  
  return <div>{price}</div>;
}

// ✅ CORRECT - Client Component (React Hook)
'use client';
import { useCurrency } from '@/hooks/useCurrency';

function PriceDisplay({ amount }: { amount: number }) {
  const { formatPrice, isLoading } = useCurrency();
  
  if (isLoading) return <Skeleton />;
  
  return <div>{formatPrice(amount)}</div>;
}
```

## 🛠️ Configuration

### Admin Settings

**Location:** `/webapp/settings` → Finance & Tax tab

**Fields:**

1. **Currency Code** - `CAD`, `USD`, `VND`
2. **Currency Symbol** - `$`, `₫`, etc.
3. **Decimal Places** - `0-4` (Default: `0` for VND, `2` for CAD/USD)
4. **Locale** - `en-CA`, `en-US`, `vi-VN`

### Payload CMS Global

**Slug:** `finance-settings`

```typescript
{
  currency: {
    code: 'VND',
    symbol: '₫',
    decimalPlaces: 0
  },
  locale: 'vi-VN'
}
```

## 📚 API Reference

### `formatCurrency(amount, settings, options?)`

Formats a number as currency using global settings.

**Parameters:**
- `amount: number` - The amount to format
- `settings: CurrencySettings` - From `finance-settings` global
- `options?: FormatOptions` - Optional formatting preferences

**Returns:** Formatted currency string

**Examples:**

```typescript
import { formatCurrency } from '@/lib/currency';

// VND (0 decimals, suffix symbol)
formatCurrency(1000000, { code: 'VND', symbol: '₫', decimalPlaces: 0 })
// => "1,000,000 ₫"

// CAD (2 decimals, prefix symbol)
formatCurrency(1234.56, { code: 'CAD', symbol: '$', decimalPlaces: 2 })
// => "$1,234.56"

// USD (4 decimals, show code)
formatCurrency(99.9999, { code: 'USD', symbol: '$', decimalPlaces: 4 }, { showCode: true })
// => "$99.9999 USD"
```

### `formatCompactCurrency(amount, settings, locale?)`

Formats large amounts using compact notation (e.g., 1M, 2.5K).

**Examples:**

```typescript
// VND
formatCompactCurrency(1500000, { code: 'VND', symbol: '₫', decimalPlaces: 0 })
// => "1.5M ₫"

// CAD
formatCompactCurrency(2500, { code: 'CAD', symbol: '$', decimalPlaces: 2 })
// => "$2.5K"
```

### `useCurrency()` - React Hook

Client-side hook to access currency settings.

**Returns:**
- `settings: CurrencySettings | null` - Current currency settings
- `locale: string` - Current locale (e.g., `en-CA`, `vi-VN`)
- `isLoading: boolean` - Loading state
- `error: string | null` - Error message if fetch failed
- `formatPrice: (amount: number) => string` - Format price function
- `formatCompact: (amount: number) => string` - Compact format function

**Example:**

```tsx
'use client';
import { useCurrency } from '@/hooks/useCurrency';

function ServiceCard({ service }) {
  const { formatPrice, settings, isLoading } = useCurrency();
  
  if (isLoading) return <Skeleton />;
  
  return (
    <div>
      <h3>{service.name}</h3>
      <p>Price: {formatPrice(service.price)}</p>
      <p>Currency: {settings.code}</p>
    </div>
  );
}
```

## 🌍 Localization

The `locale` setting controls:

1. **Thousand Separator:**
   - `en-CA`, `en-US`: `,` (e.g., `1,000`)
   - `vi-VN`: `.` (e.g., `1.000`)

2. **Decimal Separator:**
   - `en-CA`, `en-US`: `.` (e.g., `1.50`)
   - `vi-VN`: `,` (e.g., `1,50`)

3. **Symbol Position:**
   - `CAD`, `USD`: Prefix (`$100`)
   - `VND`: Suffix (`100 ₫`)

## 📋 Common Patterns

### Server Component (Recommended)

```tsx
import { getPayloadClient } from '@/lib/payload';
import { formatCurrency } from '@/lib/currency';

export default async function OrderSummary({ orderId }) {
  const payload = await getPayloadClient();
  
  const [order, financeSettings] = await Promise.all([
    payload.findByID({ collection: 'orders', id: orderId }),
    payload.findGlobal({ slug: 'finance-settings' })
  ]);
  
  const total = formatCurrency(order.total, financeSettings.currency, {
    locale: financeSettings.locale
  });
  
  return <div>Total: {total}</div>;
}
```

### Client Component (Interactive)

```tsx
'use client';
import { useCurrency } from '@/hooks/useCurrency';

function Cart({ items }) {
  const { formatPrice, isLoading } = useCurrency();
  
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          {item.name}: {formatPrice(item.price)}
        </div>
      ))}
      <div>Subtotal: {formatPrice(subtotal)}</div>
    </div>
  );
}
```

### API Route

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { formatCurrency } from '@/lib/currency';

export async function GET(req: NextRequest) {
  const payload = await getPayloadClient();
  const financeSettings = await payload.findGlobal({ slug: 'finance-settings' });
  
  const products = await payload.find({ collection: 'products' });
  
  const formatted = products.docs.map(product => ({
    ...product,
    priceFormatted: formatCurrency(product.price, financeSettings.currency)
  }));
  
  return NextResponse.json({ products: formatted });
}
```

## ⚠️ Important Notes

1. **Server Components Preferred:** Always fetch `finance-settings` on the server when possible (faster, SEO-friendly).

2. **Cache Settings:** Finance settings are cached. If you update them, use:
   ```typescript
   revalidatePath('/webapp/settings');
   ```

3. **TypeScript Types:** Always import `CurrencySettings` type from `@/lib/currency`.

4. **Fallback Values:** The `useCurrency()` hook provides fallback values if fetch fails.

5. **AI Integration:** When using AI Function Calling, always pass currency settings to ensure correct formatting in responses.

## 🔗 Related Documentation

- [Finance Settings Global](../src/modules/core/globals/FinanceSettings.ts)
- [Settings Form UI](../components/admin/SettingsForm.tsx)
- [Server Actions](../actions/settings.ts)

---

**Need Help?** Check the `/docs` folder or use AI Chat at `/webapp/ai/chat`.
