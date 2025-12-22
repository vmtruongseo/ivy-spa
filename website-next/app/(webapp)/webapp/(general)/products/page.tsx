import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import ProductListClient from './_components/ProductListClient';
import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FolderOpen } from 'lucide-react';
import { DataExportImport } from '@/components/ui/data-export-import';
import { getAllProducts, importProducts } from './actions';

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
    limit?: string;
    sort?: string;
    status?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limitParam = resolvedParams?.limit;
  const limit = limitParam === 'all' ? 0 : (Number(limitParam) || 12);
  const sort = resolvedParams?.sort || '-createdAt';
  const filter = resolvedParams?.filter;

  const payload = await getPayloadClient();

  // Fetch categories for filter dropdown
  const categoriesResult = await payload.find({
    collection: 'categories',
    where: {
      or: [
        { type: { equals: 'product' } },
        { type: { equals: 'both' } },
      ],
    },
    limit: 100,
    sort: 'order',
  });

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
    if (resolvedParams.category === 'none') {
      where['category'] = { exists: false };
    } else {
      where['category'] = { equals: resolvedParams.category };
    }
  }

  if (resolvedParams?.status) {
    if (resolvedParams.status === 'active') {
      where['isActive'] = { equals: true };
    } else if (resolvedParams.status === 'inactive') {
      where['isActive'] = { equals: false };
    }
  }

  if (filter === 'low-stock') {
    where['stockQuantity'] = { less_than_equal: 5 };
  } else if (filter === 'out-of-stock') {
    where['stockQuantity'] = { less_than_equal: 0 };
  }

  // Fetch data
  const { docs, totalPages, totalDocs } = await payload.find({
    collection: 'products',
    where,
    page: limitParam === 'all' ? undefined : page,
    limit: limitParam === 'all' ? 0 : limit,
    pagination: limitParam !== 'all',
    sort,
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-playfair">Products Catalog</h1>
          <p className="text-gray-500">Manage your retail products and inventory items.</p>
        </div>
        <div className="flex gap-2">
          <DataExportImport
            filename="products_export"
            fetchData={getAllProducts}
            allowImport={true}
            onImport={importProducts}
          />
          <Link href="/webapp/products/categories">
            <Button variant="outline">
              <FolderOpen className="w-4 h-4 mr-2" />
              Manage Categories
            </Button>
          </Link>
        </div>
      </div>

      <ProductListClient
        data={docs}
        totalPages={totalPages}
        currentPage={page}
        totalItems={totalDocs}
        itemsPerPage={limit || 12}
        categories={categoriesResult.docs}
        permissions={permissions}
      />
    </div>
  );
}
