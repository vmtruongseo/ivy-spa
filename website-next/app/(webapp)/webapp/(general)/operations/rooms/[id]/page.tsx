import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import RoomDetailView from './_components/room-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Room Details | IVY Webapp',
};

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    // Fetch user with roles to check permissions
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });

    if (!checkPermission(currentUser, 'operations:rooms:read')) {
      redirect('/webapp');
    }

    const room = await payload.findByID({
      collection: 'rooms',
      id: resolvedParams.id,
      depth: 1,
    });

    if (!room) {
      return notFound();
    }

    return <RoomDetailView room={room} />;
  } catch (error) {
    console.error("Error fetching room:", error);
    return notFound();
  }
}
