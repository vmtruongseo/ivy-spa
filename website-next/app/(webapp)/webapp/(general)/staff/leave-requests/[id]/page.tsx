import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import LeaveRequestDetailView from './_components/leave-request-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: 'Leave Request Details | IVY Webapp',
};

export default async function LeaveRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const request = await payload.findByID({
      collection: 'leave-requests',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!request) {
      return notFound();
    }

    return <LeaveRequestDetailView request={request} />;
  } catch (error) {
    console.error("Error fetching leave request:", error);
    return notFound();
  }
}
