import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import MembershipList from './_components/MembershipList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Memberships | CRM | IVY Beauty & Spa',
  description: 'Manage membership tiers and benefits',
};

export default async function MembershipsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const memberships = await payload.find({
    collection: 'memberships',
    limit,
    page,
    depth: 1,
    sort: 'minSpend',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Membership Tiers"
        description="Manage membership tiers, spending thresholds, and benefits"
        action={{
          label: "Add Tier",
          href: "/webapp/crm/memberships/new"
        }}
      />

      <MembershipList 
        data={memberships.docs}
        totalPages={memberships.totalPages}
        currentPage={memberships.page || 1}
      />
    </div>
  );
}
