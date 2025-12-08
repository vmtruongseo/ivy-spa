# Module Documentation: Sales & Inventory

**Module Name:** Sales
**Path:** `src/modules/sales`
**Description:** The Sales module manages the Point of Sale (POS), e-commerce orders, product inventory, and supply chain.

## 📂 Directory Structure

```
src/modules/sales/
├── collections/       # Payload Collections
│   ├── Orders.ts
│   ├── PaymentMethods.ts
│   ├── Products.ts
│   ├── PurchaseOrders.ts
│   ├── ShippingMethods.ts
│   ├── StockLevels.ts
│   ├── StockMovements.ts
│   ├── Suppliers.ts
│   └── TipRecords.ts
├── globals/           # Payload Globals
│   ├── InventorySettings.ts
│   └── TipSettings.ts
├── hooks/             # Collection Hooks
│   ├── createPackageOnOrder.ts
│   ├── createVoucherOnOrder.ts
│   ├── deductPackageOnOrder.ts
│   ├── deductStockOnOrder.ts
│   ├── extractTipOnOrder.ts
│   ├── sendLowStockEmailTask.ts
│   ├── sendOrderConfirmation.ts
│   └── syncCustomerFromOrder.ts
└── tasks/
    ├── sendLowStockEmailTask.ts
    └── sendOrderConfirmationTask.ts
```

## 🗄️ Data Models

### 1. Orders (`orders`)
*   **Purpose:** Central record for all transactions (Service Sales, Product Sales, Package Sales).
*   **Key Fields:** `customer`, `items` (Array), `total`, `status`, `paymentMethod`, `source` (POS/Online).
*   **Hooks:**
    *   `deductStockOnOrder`: Reduces product inventory.
    *   `createPackageOnOrder`: Generates `TreatmentCourse` for package items.
    *   `deductPackageOnOrder`: Consumes `TreatmentCourse` sessions for redemption items.
    *   `calculateCommissionOnOrder`: Triggers Service Ops logic.

### 2. Products (`products`)
*   **Purpose:** Retail items.
*   **Key Fields:** `name`, `sku`, `price`, `costPrice`, `category`, `supplier`.

### 3. Stock Levels (`stock-levels`)
*   **Purpose:** Tracks inventory quantity per location.
*   **Key Fields:** `product`, `location`, `quantity`, `minStockLevel`.

### 4. Stock Movements (`stock-movements`)
*   **Purpose:** Audit trail for inventory changes.
*   **Key Fields:** `product`, `location`, `quantity`, `type` (adjustment/sale/return/receive), `reason`.

### 5. Suppliers (`suppliers`)
*   **Purpose:** Vendor management.
*   **Key Fields:** `name`, `contactPerson`, `email`, `phone`.

## ⚙️ Key Logic & Workflows

### Order Processing
1.  **Cart:** Items added (Services, Products, Packages).
2.  **Checkout:** Payment processed.
3.  **Completion:** Order status -> `completed`.
4.  **Post-Processing:**
    *   Inventory deducted.
    *   Commissions calculated.
    *   Packages created/redeemed.
    *   Loyalty points awarded.

### Inventory Management
*   **Tracking:** Stock is tracked per location.
*   **Low Stock:** `sendLowStockEmailTask` runs periodically to check `StockLevels` against `minStockLevel`.
*   **Replenishment:** `PurchaseOrders` are created to restock from `Suppliers`.

## 🛠️ Implementation Status
*   ✅ Order Management (POS & Online)
*   ✅ Product Catalog
*   ✅ Multi-location Inventory
*   ✅ Package Sales & Redemption Logic
*   ✅ Supplier Management
*   🚧 Purchase Order Generation (UI pending)
