import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import BookingDetailView from './_components/booking-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Booking Details | IVY Webapp',
};

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

    if (!checkPermission(currentUser, 'operations:bookings:read')) {
      redirect('/webapp');
    }

    const booking = await payload.findByID({
      collection: 'bookings',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!booking) {
      return notFound();
    }

    return <BookingDetailView booking={booking} />;
  } catch (error) {
    console.error("Error fetching booking:", error);
    return notFound();
  }
}
