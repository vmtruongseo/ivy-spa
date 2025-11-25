# IMPLEMENTATION GUIDE - PHASE 3: INVENTORY & MARKETING

**Context:** This guide details the implementation of Inventory Management and Marketing features following the **Modular Monolith** architecture.

---

## 1. ARCHITECTURE OVERVIEW

We are extending the existing modules (`sales`, `crm`) and creating a new `marketing` module.

| Feature | Module | Path |
| :--- | :--- | :--- |
| **Inventory** | `sales` | `src/modules/sales/` |
| **Coupons** | `marketing` | `src/modules/marketing/` |
| **Reporting** | `analytics` | `src/modules/analytics/` |

---

## 2. INVENTORY MANAGEMENT (Sales Module)

### A. Data Model Updates (`Products` Collection)

Modify `src/modules/sales/collections/Products.ts` to include inventory fields.

```typescript
// Fields to add
{
  name: 'manageStock',
  type: 'checkbox',
  label: 'Manage Stock?',
  defaultValue: true,
},
{
  name: 'stockQuantity',
  type: 'number',
  label: 'Stock Quantity',
  admin: {
    condition: (data) => data.manageStock,
  },
},
{
  name: 'lowStockThreshold',
  type: 'number',
  label: 'Low Stock Threshold',
  defaultValue: 5,
  admin: {
    condition: (data) => data.manageStock,
  },
}
```

### B. Stock Deduction Logic (Hook)

Create `src/modules/sales/hooks/deductStock.ts`. This hook runs **after** an Order is created or updated.

**Logic Flow:**
1.  Check if `operation` is `create` or `update`.
2.  Check if `doc.status` is `completed`.
3.  Iterate through `doc.items`.
4.  For each item where `type === 'product'`:
    *   Fetch the Product document.
    *   If `manageStock` is true:
        *   Calculate `newStock = currentStock - quantity`.
        *   Update Product document.
        *   (Optional) If `newStock < lowStockThreshold`, trigger alert.

**Code Snippet (Concept):**

```typescript
import { CollectionAfterChangeHook } from 'payload/types';

export const deductStock: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  // Only run if status changed to completed
  if (doc.status === 'completed' && (operation === 'create' || previousDoc?.status !== 'completed')) {
    
    for (const item of doc.items) {
      if (item.type === 'product') {
        const product = await req.payload.findByID({
          collection: 'products',
          id: item.product,
        });

        if (product.manageStock) {
          await req.payload.update({
            collection: 'products',
            id: item.product,
            data: {
              stockQuantity: product.stockQuantity - item.quantity,
            },
          });
        }
      }
    }
  }
  return doc;
};
```

---

## 3. MARKETING MODULE (Coupons & Promotions)

### A. Create Collection (`Coupons.ts`)

Create `src/modules/marketing/collections/Coupons.ts`.

```typescript
import { CollectionConfig } from 'payload/types';

export const Coupons: CollectionConfig = {
  slug: 'coupons',
  admin: {
    group: 'Marketing',
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Percentage', value: 'percentage' },
        { label: 'Fixed Amount', value: 'fixed' },
      ],
      required: true,
    },
    {
      name: 'value',
      type: 'number',
      required: true,
    },
    {
      name: 'minOrderValue',
      type: 'number',
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    }
  ],
};
```

### B. Coupon Validation API

Create a custom endpoint in `src/modules/marketing/endpoints/validateCoupon.ts`.

**Endpoint Logic:**
1.  Receive `code` and `cartTotal`.
2.  Find Coupon by `code`.
3.  Check `isActive`, `startDate`, `endDate`.
4.  Check `minOrderValue`.
5.  Calculate discount.
6.  Return `{ valid: true, discount: 100000, newTotal: 900000 }`.

---

## 4. IMPLEMENTATION STEPS

1.  **Step 1:** Update `Products` collection with stock fields.
2.  **Step 2:** Implement `deductStock` hook in `Orders` collection.
3.  **Step 3:** Create `Coupons` collection and register in `payload.config.ts`.
4.  **Step 4:** Implement `validateCoupon` API.
5.  **Step 5:** Update POS Frontend (`SpaPOS.tsx`) to handle coupon input.

---

## 5. TESTING STRATEGY

-   **Inventory:**
    -   Create Product with Stock = 10.
    -   Create Order for 2 items.
    -   Verify Stock becomes 8.
-   **Coupons:**
    -   Create Coupon "SAVE10" (10%).
    -   Apply to Cart of 1,000,000.
    -   Verify Total is 900,000.
