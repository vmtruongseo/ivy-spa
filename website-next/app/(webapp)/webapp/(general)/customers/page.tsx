import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import CustomerListClient from './_components/CustomerListClient';

export const metadata = {
  title: 'Customers | IVY Spa',
  description: 'Manage customer profiles, history, and loyalty points.',
};

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    query?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams?.page) || 1;
  const query = resolvedParams?.query || '';
  const limit = 12;

  const payload = await getPayloadClient();

  const where: any = {};
  if (query) {
    where['or'] = [
      { fullName: { like: query } },
      { phone: { like: query } },
      { email: { like: query } },
    ];
  }

  const { docs: customers, totalPages } = await payload.find({
    collection: 'customers',
    where,
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="h-[calc(100vh-6rem)] p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Customers</h1>
        <p className="text-gray-500">Manage customer profiles and history.</p>
      </div>

      <CustomerListClient 
        data={customers as any}
        totalPages={totalPages}
        currentPage={page}
      />
    </div>
  );
}
