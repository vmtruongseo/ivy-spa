import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import PurchaseOrderDetailView from './_components/purchase-order-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: 'Purchase Order Details | IVY Webapp',
};

export default async function PurchaseOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const po = await payload.findByID({
      collection: 'purchase-orders',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!po) {
      return notFound();
    }

    return <PurchaseOrderDetailView po={po} />;
  } catch (error) {
    console.error("Error fetching purchase order:", error);
    return notFound();
  }
}
