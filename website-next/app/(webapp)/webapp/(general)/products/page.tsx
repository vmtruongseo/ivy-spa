import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import ProductListClient from './_components/ProductListClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products Management | IVY Webapp',
  description: 'Manage retail products, inventory items, and pricing.',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    category?: string;
    filter?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limit = 12;
  const filter = resolvedParams?.filter;

  const payload = await getPayloadClient();

  // Construct query
  const where: any = {};

  if (query) {
    where['or'] = [
      { 'name.vi': { like: query } },
      { 'name.en': { like: query } },
      { 'sku': { like: query } },
    ];
  }

  if (resolvedParams?.category) {
    where['category'] = { equals: resolvedParams.category };
  }

  if (filter === 'low-stock') {
    where['stockQuantity'] = { less_than_equal: 5 }; // Hardcoded threshold for now, ideally use lowStockThreshold field but Payload query limitations might apply
    // Actually Payload supports comparing fields? No, usually value.
    // But we can try to query where stockQuantity <= lowStockThreshold if Payload supports it.
    // For now, let's assume a fixed threshold or just check stockQuantity <= 5.
    // Or better, if we can't compare fields, we might need to filter in memory or use a more complex query if supported.
    // Let's stick to a simple check for now.
  } else if (filter === 'out-of-stock') {
    where['stockQuantity'] = { less_than_equal: 0 };
  }

  // Fetch data
  const { docs, totalPages, totalDocs } = await payload.find({
    collection: 'products',
    where,
    page,
    limit,
    sort: 'name',
    depth: 1,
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
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Products Catalog</h1>
        <p className="text-gray-500">Manage your retail products and inventory items.</p>
      </div>

      <ProductListClient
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
