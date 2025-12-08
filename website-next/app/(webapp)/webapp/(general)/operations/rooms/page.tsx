import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import RoomList from './_components/RoomList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Rooms | Operations | IVY Beauty & Spa',
  description: 'Manage treatment rooms',
};

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const rooms = await payload.find({
    collection: 'rooms',
    limit,
    page,
    depth: 1,
    sort: 'name',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Treatment Rooms"
        description="Manage treatment rooms and availability"
        action={{
          label: "Add Room",
          href: "/webapp/operations/rooms/new"
        }}
      />

      <RoomList 
        data={rooms.docs}
        totalPages={rooms.totalPages}
        currentPage={rooms.page || 1}
      />
    </div>
  );
}
