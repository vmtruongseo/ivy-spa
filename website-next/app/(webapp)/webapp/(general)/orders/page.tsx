import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import OrderListClient from './_components/OrderListClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orders Management | IVY Webapp',
  description: 'Manage sales orders, invoices, and payments.',
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    status?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limit = 20; // Table view can show more rows

  const payload = await getPayloadClient();

  // Construct query
  const where: any = {};

  if (query) {
    // Search by ID or Customer Name (requires relationship query if supported, or just ID for now)
    // Note: Searching relationship fields in Payload requires specific syntax or might be limited in 'like' queries.
    // For now, we'll search by ID.
    where['id'] = { like: query };
  }

  if (resolvedParams?.status && resolvedParams.status !== 'all') {
    where['status'] = { equals: resolvedParams.status };
  }

  // Fetch data
  const { docs, totalPages, totalDocs } = await payload.find({
    collection: 'orders',
    where,
    page,
    limit,
    sort: '-createdAt', // Newest first
    depth: 1, // Populate customer
  });

  // Mock Permissions
  const permissions = {
    canCreate: true,
    canUpdate: true,
    canDelete: true,
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Sales Orders</h1>
        <p className="text-gray-500">Track and manage customer orders and payments.</p>
      </div>

      <OrderListClient
        data={docs}
        totalPages={totalPages}
        currentPage={page}
        totalItems={totalDocs}
        itemsPerPage={limit}
        permissions={permissions}
      />
    </div>
  );
}
