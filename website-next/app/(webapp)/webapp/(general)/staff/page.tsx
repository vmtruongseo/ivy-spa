import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import StaffListClient from './_components/StaffListClient';

export const metadata = {
  title: 'Staff Management | IVY Admin',
};

export default async function StaffPage({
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

  const where: any = {};
  if (query) {
    where['or'] = [
      { 'name.vi': { like: query } },
      { 'name.en': { like: query } },
      { email: { like: query } },
    ];
  }

  const { docs: staff, totalPages } = await payload.find({
    collection: 'staff',
    where,
    page,
    limit,
    sort: 'name',
    depth: 1,
  });

  return (
    <div className="h-[calc(100vh-6rem)] p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Staff Management</h1>
        <p className="text-gray-500">Manage staff members, roles, and permissions.</p>
      </div>

      <StaffListClient 
        data={staff as any}
        totalPages={totalPages}
        currentPage={page}
      />
    </div>
  );
}
