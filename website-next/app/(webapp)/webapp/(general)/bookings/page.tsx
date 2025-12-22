import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import BookingListClient from './_components/BookingListClient';
import { startOfDay, endOfDay, subDays, addDays, parseISO, isValid } from 'date-fns';

export const metadata = {
  title: 'Booking Management | IVY Spa',
  description: 'Manage all bookings, filter by status, and search customers.',
};

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    query?: string;
    status?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams?.page) || 1;
  const query = resolvedParams?.query || '';
  const status = resolvedParams?.status || 'all';
  const location = resolvedParams?.location || 'all';

  // Date Range Logic
  const now = new Date();
  const defaultStart = subDays(now, 7).toISOString();
  const defaultEnd = addDays(now, 7).toISOString();

  const startDateStr = resolvedParams?.startDate || defaultStart;
  const endDateStr = resolvedParams?.endDate || defaultEnd;

  const start = isValid(parseISO(startDateStr)) ? parseISO(startDateStr) : parseISO(defaultStart);
  const end = isValid(parseISO(endDateStr)) ? parseISO(endDateStr) : parseISO(defaultEnd);

  const payload = await getPayloadClient();
  const limit = 10;

  // Build Where Query
  const where: any = {
    and: [
      { startTime: { greater_than_equal: startOfDay(start).toISOString() } },
      { startTime: { less_than_equal: endOfDay(end).toISOString() } },
    ],
  };

  if (query) {
    where.and.push({
      or: [
        { 'customer.name': { like: query } },
        { 'customer.phone': { like: query } },
        { id: { like: query } },
      ],
    });
  }

  if (status !== 'all') {
    where.and.push({ status: { equals: status } });
  }

  if (location !== 'all') {
    where.and.push({ 'location.id': { equals: location } });
  }

  // Fetch Bookings
  const { docs: bookings, totalPages, totalDocs } = await payload.find({
    collection: 'bookings',
    where,
    page,
    limit,
    sort: '-startTime',
    depth: 2, // Need depth for customer, service, staff details
  });

  // Fetch Staff & Locations for Filters/Modals
  const { docs: staffList } = await payload.find({
    collection: 'staff',
    limit: 100,
    sort: 'name',
  });

  const { docs: locationsList } = await payload.find({
    collection: 'locations',
    limit: 100,
    sort: 'name',
  });

  const { docs: servicesList } = await payload.find({
    collection: 'services',
    limit: 100,
    sort: 'name',
  });

  return (
    <div className="h-[calc(100vh-6rem)] p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Booking Management</h1>
        <p className="text-gray-500">View and manage appointments, check-ins, and status.</p>
      </div>

      <BookingListClient
        data={bookings as any}
        totalPages={totalPages}
        currentPage={page}
        totalItems={totalDocs}
        itemsPerPage={limit}
        staffList={staffList}
        locationsList={locationsList}
        servicesList={servicesList}
        startDate={startDateStr}
        endDate={endDateStr}
      />
    </div>
  );
}
