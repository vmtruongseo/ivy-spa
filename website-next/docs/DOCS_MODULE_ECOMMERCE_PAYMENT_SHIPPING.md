# MODULE ANALYSIS: E-COMMERCE (Payment & Shipping)

**Date:** December 7, 2025
**Status:** Analysis & Design Proposal
**Author:** AI Assistant

---

## 1. CURRENT STATE ANALYSIS

### 1.1. Payment Methods
*   **Current Implementation:** Hardcoded enum in `Orders` collection (`cash`, `credit_card`, `bank_transfer`).
*   **Limitations:**
    *   No configuration (API Keys, Merchant IDs) stored in DB.
    *   No toggle to enable/disable methods dynamically.
    *   No instructions for "Bank Transfer" (Account number, content) displayed to user.
    *   No integration with real gateways (Stripe, VNPay, MoMo).

### 1.2. Shipping Methods
*   **Current Implementation:** Non-existent.
*   **Limitations:**
    *   No shipping cost calculation.
    *   No shipping zones (e.g., Free for District 1, Fee for others).
    *   No tracking URL or carrier integration.

### 1.3. Architecture
*   **Modular Monolith:** Sales module handles Orders, but lacks dedicated sub-modules for Payment and Shipping configuration.

---

## 2. DETAILED DESIGN PROPOSAL

### 2.1. Payment Module
**Objective:** Dynamic, configurable payment methods.

**New Collection: `PaymentMethods`**
*   **Fields:**
    *   `name`: string (e.g., "Bank Transfer (VietQR)")
    *   `code`: string (unique, e.g., `bank_transfer`)
    *   `type`: select ('offline', 'gateway')
    *   `isActive`: boolean
    *   `instructions`: richText (Shown to user at checkout, e.g., Bank details)
    *   `config`: group (Protected, admin only)
        *   `apiKey`: text
        *   `secretKey`: text
        *   `endpoint`: text
    *   `icon`: media

**Integration:**
*   Update `Orders` to link `paymentMethod` to this collection instead of a static string.
*   Checkout API (`POST /api/orders`) validates if the selected method is active.

### 2.2. Shipping Module
**Objective:** Flexible shipping rates and zones.

**New Collection: `ShippingMethods`**
*   **Fields:**
    *   `name`: string (e.g., "Express Delivery")
    *   `isActive`: boolean
    *   `rateType`: select ('flat', 'price_based', 'weight_based', 'free')
    *   `baseRate`: number
    *   `zones`: array (List of Cities/Districts this applies to)
    *   `minOrderValue`: number (For free shipping condition)

**Integration:**
*   Update `Orders` to include `shippingMethod` (relationship) and `shippingFee` (number).
*   Checkout UI calls `POST /api/shipping/calculate` to get rates based on address.

---

## 3. IMPLEMENTATION PLAN

### Phase 1: Payment Configuration
1.  Create `src/modules/sales/collections/PaymentMethods.ts`.
2.  Seed default methods: Cash (COD), Bank Transfer.
3.  Update `Orders` collection to use relationship.
4.  Update Checkout UI to fetch active methods from API.

### Phase 2: Shipping Configuration
1.  Create `src/modules/sales/collections/ShippingMethods.ts`.
2.  Implement logic for rate calculation (Flat rate initially).
3.  Update `Orders` to store shipping fee.
4.  Update Checkout UI to select shipping method.

### Phase 3: Gateway Integration (Future)
1.  Implement VNPay / MoMo adapters using the `config` fields in `PaymentMethods`.
2.  Implement Webhook handler for payment status updates.

---

## 4. TECHNICAL SCHEMA UPDATES

### 4.1. PaymentMethods Collection
```typescript
// src/modules/sales/collections/PaymentMethods.ts
export const PaymentMethods: CollectionConfig = {
  slug: 'payment-methods',
  access: { read: () => true }, // Public read for checkout
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'code', type: 'text', unique: true },
    { name: 'isActive', type: 'checkbox', defaultValue: true },
    { name: 'instructions', type: 'richText' }, // Bank info here
    { name: 'icon', type: 'upload', relationTo: 'media' }
  ]
}
```

### 4.2. ShippingMethods Collection
```typescript
// src/modules/sales/collections/ShippingMethods.ts
export const ShippingMethods: CollectionConfig = {
  slug: 'shipping-methods',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'rate', type: 'number', required: true },
    { name: 'minOrderForFree', type: 'number' },
    { name: 'regions', type: 'array', fields: [{ name: 'code', type: 'text' }] }
  ]
}
```

### 4.3. Update Orders Collection
```typescript
// src/modules/sales/collections/Orders.ts
fields: [
  // Replace select with relationship
  {
    name: 'paymentMethod',
    type: 'relationship',
    relationTo: 'payment-methods',
    required: true
  },
  {
    name: 'shippingMethod',
    type: 'relationship',
    relationTo: 'shipping-methods'
  },
  {
    name: 'shippingFee',
    type: 'number',
    defaultValue: 0
  }
]
```
