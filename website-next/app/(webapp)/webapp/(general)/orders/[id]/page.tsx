import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from 'next/navigation';
import OrderDetailView from './_components/order-detail-view';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order Details | IVY Webapp',
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const order = await payload.findByID({
      collection: 'orders',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!order) {
      return notFound();
    }

    return <OrderDetailView order={order} />;
  } catch (error) {
    console.error("Error fetching order:", error);
    return notFound();
  }
}
