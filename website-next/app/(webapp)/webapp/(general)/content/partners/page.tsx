import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import PartnerList from './_components/PartnerList';

export const dynamic = 'force-dynamic';

export default async function PartnersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const search = resolvedSearchParams?.search || '';
  const limit = 20;

  const payload = await getPayloadClient();
  
  const partners = await payload.find({
    collection: 'partners',
    page,
    limit,
    sort: 'order',
    where: search ? {
      name: {
        contains: search,
      },
    } : undefined,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Partners"
        description="Manage partner logos and links."
        action={{
          label: "Add Partner",
          href: "/webapp/content/partners/new"
        }}
      />

      <PartnerList
        data={partners.docs}
        totalPages={partners.totalPages}
        currentPage={partners.page || 1}
      />
    </div>
  );
}
