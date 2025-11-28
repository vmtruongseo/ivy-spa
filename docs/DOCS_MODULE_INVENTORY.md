# Inventory Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Handles product stock, supplier orders, and consumption tracking.

## Current Assessment
**Status:** ✅ Operational
- **Product Management:** Retail and Consumable items are separated.
- **Stock Tracking:** Basic quantity tracking per location.
- **Purchase Orders:** Workflow from Draft to Received is implemented.
- **UI:** Inventory dashboard with low stock alerts.

## Features
1.  **Product Management**: Retail and Consumable items.
2.  **Purchase Orders**:
    - Create orders for Suppliers.
    - Track status (Pending -> Received).
    - Auto-update stock upon receipt.
3.  **Stock Tracking**:
    - Real-time stock levels per branch.
    - Low stock alerts.

## Data Schema
- **Collection**: `Products` (Retail)
- **Collection**: `InventoryItems` (Consumables)
- **Collection**: `PurchaseOrders`
    - `supplier`
    - `items` (Array of Product + Quantity)
    - `status`

## Folder Structure
```
src/modules/sales/
├── collections/
│   ├── Products.ts         # Retail items
│   ├── InventoryItems.ts   # Consumables
│   └── PurchaseOrders.ts   # PO schema
├── components/
│   └── StockLevel.tsx      # Visual indicator
└── actions/
    └── inventory.ts        # Stock adjustment logic
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable Inventory.
2.  **Add Product:** Create a `Product` with `trackStock: true`.
3.  **Receive Stock:** Create a `PurchaseOrder`, add the product, and set status to `received`.
4.  **Verify:** Check `Product` stock level has increased.

**For Users:**
- **Managers:** Use `/webapp/inventory` to view stock levels and create POs.
- **Staff:** Can view stock but cannot adjust without permission.

## Expansion Proposals (Roadmap)
- **Phase 2**: FIFO (First-In-First-Out) cost tracking.
- **Phase 3**: Barcode scanning for stocktaking.
- **Phase 4**: Auto-reorder rules based on velocity.
