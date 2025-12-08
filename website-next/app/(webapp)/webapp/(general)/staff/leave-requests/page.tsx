import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import LeaveRequestList from './_components/LeaveRequestList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Leave Requests | Staff | IVY Beauty & Spa',
  description: 'Manage staff leave requests',
};

export default async function LeaveRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const requests = await payload.find({
    collection: 'leave-requests',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Manage staff leave requests and approvals"
        action={{
          label: "New Request",
          href: "/webapp/staff/leave-requests/new"
        }}
      />

      <LeaveRequestList 
        data={requests.docs as any}
        totalPages={requests.totalPages}
        currentPage={requests.page || 1}
      />
    </div>
  );
}
