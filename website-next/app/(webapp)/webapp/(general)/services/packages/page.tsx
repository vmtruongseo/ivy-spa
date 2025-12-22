import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import PackageListClient from './_components/PackageListClient';
import { Metadata } from 'next';
import { Package } from '@/types/package-manual';

export const metadata: Metadata = {
  title: 'Packages Management | IVY Webapp',
  description: 'Manage treatment packages and bundles.',
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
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
    ];
  }

  // Fetch data
  const { docs, totalPages, totalDocs } = await payload.find({
    collection: 'packages' as any,
    where,
    page,
    limit,
    sort: 'name',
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
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Treatment Packages</h1>
        <p className="text-gray-500">Manage prepaid packages, combos, and treatment courses.</p>
      </div>

      <PackageListClient
        data={docs as unknown as Package[]}
        totalPages={totalPages}
        currentPage={page}
        totalItems={totalDocs}
        permissions={permissions}
      />
    </div>
  );
}
