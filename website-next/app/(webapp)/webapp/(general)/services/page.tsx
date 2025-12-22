import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import ServiceListClient from './_components/ServiceListClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services Management | IVY Webapp',
  description: 'Manage spa services, prices, and categories.',
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    category?: string;
    type?: string;
    limit?: string;
    sort?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limitParam = resolvedParams?.limit;
  const limit = limitParam === 'all' ? 0 : (Number(limitParam) || 12);
  const sort = resolvedParams?.sort || '-createdAt';

  const payload = await getPayloadClient();

  // Fetch categories for filter dropdown
  const categoriesResult = await payload.find({
    collection: 'categories',
    where: {
      or: [
        { type: { equals: 'service' } },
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
    ];
  }

  if (resolvedParams?.category) {
    where['category'] = { equals: resolvedParams.category };
  }

  if (resolvedParams?.type) {
    where['type'] = { equals: resolvedParams.type };
  }

  // Fetch data
  const { docs, totalPages, totalDocs } = await payload.find({
    collection: 'services',
    where,
    page: limitParam === 'all' ? undefined : page,
    limit: limitParam === 'all' ? 0 : limit,
    pagination: limitParam !== 'all',
    sort,
    depth: 1, // Populate category and image
  });

  // Mock Permissions (Replace with actual RBAC check later)
  const permissions = {
    canCreate: true, // TODO: checkPermission(user, 'catalog:services:create')
    canUpdate: true, // TODO: checkPermission(user, 'catalog:services:update')
    canDelete: true, // TODO: checkPermission(user, 'catalog:services:delete')
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Services Catalog</h1>
        <p className="text-gray-500">Manage your service menu, pricing, and descriptions.</p>
      </div>

      <ServiceListClient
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
