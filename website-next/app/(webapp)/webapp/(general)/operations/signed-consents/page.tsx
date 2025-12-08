import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import SignedConsentList from './_components/SignedConsentList';
import { startOfDay, subDays, subMonths } from 'date-fns';

export const metadata = {
  title: 'Signed Consents | IVY Spa',
  description: 'View and manage signed consent forms',
};

export default async function SignedConsentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    query?: string;
    sort?: string;
    timeRange?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams?.page) || 1;
  const query = resolvedParams?.query || '';
  const sortParam = resolvedParams?.sort || 'newest';
  const timeRange = resolvedParams?.timeRange || 'all';
  const limit = 12;

  const payload = await getPayloadClient();

  const where: any = {};

  // Handle Time Range
  if (timeRange !== 'all') {
    const now = new Date();
    let startDate;

    switch (timeRange) {
      case 'today':
        startDate = startOfDay(now);
        break;
      case 'week':
        startDate = subDays(now, 7);
        break;
      case 'month':
        startDate = subMonths(now, 1);
        break;
    }

    if (startDate) {
      where.createdAt = {
        greater_than_equal: startDate.toISOString(),
      };
    }
  }

  // Handle Search Query
  if (query) {
    const searchConditions = [];

    // 1. Check if query is a valid ID (24 hex chars)
    const isId = /^[0-9a-fA-F]{24}$/.test(query);
    if (isId) {
        // Search by ID directly (SignedConsent ID)
        searchConditions.push({ id: { equals: query } });
        // Search by Booking ID
        searchConditions.push({ booking: { equals: query } });
        // Search by Customer ID
        searchConditions.push({ customer: { equals: query } });
    }

    // 2. Search Users (Name, Email, Phone)
    const users = await payload.find({
      collection: 'users',
      where: {
        or: [
          { name: { like: query } },
          { email: { like: query } },
          { phone: { like: query } },
        ],
      },
      limit: 50,
    });
    const userIds = users.docs.map((u) => u.id);

    // 3. Search Templates (Title)
    const templates = await payload.find({
      collection: 'consent-forms',
      where: {
        title: { like: query },
      },
      limit: 50,
    });
    const templateIds = templates.docs.map((t) => t.id);

    if (userIds.length > 0) {
      searchConditions.push({ customer: { in: userIds } });
    }
    if (templateIds.length > 0) {
      searchConditions.push({ template: { in: templateIds } });
    }

    if (searchConditions.length > 0) {
      where.or = searchConditions;
    } else {
      // No matches found, force empty result
      where.id = { equals: '000000000000000000000000' };
    }
  }
  
  const { docs, totalPages } = await payload.find({
    collection: 'signed-consents',
    where,
    page,
    limit,
    sort: sortParam === 'oldest' ? 'createdAt' : '-createdAt',
    depth: 1,
  });

  return (
    <div className="h-[calc(100vh-6rem)] p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Signed Consents</h1>
        <p className="text-gray-500">View history of signed consent forms.</p>
      </div>

      <SignedConsentList 
        data={docs as any}
        totalPages={totalPages}
        currentPage={page}
      />
    </div>
  );
}
