import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import PurchaseOrderList from "@/modules/sales/components/PurchaseOrders/PurchaseOrderList";

export const metadata = {
  title: 'Purchase Orders | IVY Webapp',
};

export default async function PurchaseOrdersPage() {
  const payload = await getPayloadClient();

  let purchaseOrders: any[] = [];
  try {
    const { docs } = await payload.find({
        collection: 'purchase-orders',
        limit: 100,
        sort: '-createdAt',
        depth: 1,
    });
    purchaseOrders = docs;
  } catch (e) {
      console.log("Purchase Orders collection not found or empty");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Purchase Orders</h1>
        <p className="text-gray-500">Manage supplier orders and incoming stock.</p>
      </div>

      <PurchaseOrderList initialData={purchaseOrders} />
    </div>
  );
}
