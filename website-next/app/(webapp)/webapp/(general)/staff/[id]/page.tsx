import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import StaffDetailView from "./_components/staff-detail-view";

export default async function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  const staffId = resolvedParams.id;

  // Fetch Staff Details
  const staff = await payload.findByID({
    collection: 'users',
    id: staffId,
  });

  if (!staff) {
    notFound();
  }

  // Fetch Recent Bookings (Activity)
  const { docs: bookings } = await payload.find({
    collection: 'bookings',
    where: {
      staff: { equals: staffId },
    },
    limit: 10,
    sort: '-startTime',
    depth: 1,
  });

  // Fetch Performance Reviews
  const { docs: reviews } = await payload.find({
    collection: 'performance-reviews' as any,
    where: {
      staff: { equals: staffId },
    },
    sort: '-reviewDate',
  });

  // Fetch Rosters (Schedule)
  const { docs: rosters } = await payload.find({
    collection: 'rosters',
    where: {
      staff: { equals: staffId },
      date: { greater_than_equal: new Date().toISOString() },
    },
    limit: 5,
    sort: 'date',
  });

  // --- Real Stats Calculation ---
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // 1. Total Bookings (All time or This Month?) -> Let's do This Month for KPI
  const { totalDocs: monthBookingsCount } = await payload.find({
    collection: 'bookings',
    where: {
      staff: { equals: staffId },
      startTime: { greater_than_equal: startOfMonth.toISOString() },
      status: { equals: 'completed' },
    },
    limit: 0,
  });

  // 2. Revenue (This Month) - Mock calculation based on booking count * avg price
  // In a real scenario, we would aggregate Order items linked to this staff.
  const revenue = monthBookingsCount * 850000; 

  // 3. Avg Rating
  // Fetch reviews for this staff
  const { docs: staffReviews } = await payload.find({
    collection: 'reviews',
    where: {
      staff: { equals: staffId },
    },
    limit: 50,
  });
  
  const avgRating = staffReviews.length > 0 
    ? (staffReviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0) / staffReviews.length).toFixed(1)
    : 'N/A';

  const stats = {
    revenue,
    monthBookingsCount,
    avgRating
  };

  return (
    <StaffDetailView 
      staff={staff} 
      bookings={bookings} 
      reviews={reviews} 
      rosters={rosters} 
      stats={stats} 
    />
  );
}
