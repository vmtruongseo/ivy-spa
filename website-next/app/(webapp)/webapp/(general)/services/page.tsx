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
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const page = Number(resolvedParams?.page) || 1;
  const limit = 12; // Grid view looks better with multiples of 3/4

  const payload = await getPayloadClient();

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
    page,
    limit,
    sort: 'name',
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
        permissions={permissions}
      />
    </div>
  );
}
