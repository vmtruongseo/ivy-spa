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
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limit = 12;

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

  // Fetch data
  const { docs, totalPages } = await payload.find({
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
        <p className="text-gray-500">Manage your retail products and inventory definitions.</p>
      </div>

      <ProductListClient 
        data={docs} 
        totalPages={totalPages} 
        currentPage={page}
        permissions={permissions}
      />
    </div>
  );
}
