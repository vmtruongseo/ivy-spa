import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import CampaignList from './_components/CampaignList';

export const dynamic = 'force-dynamic';

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;

  const payload = await getPayloadClient();
  const campaigns = await payload.find({
    collection: 'campaigns',
    page,
    limit,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketing Campaigns"
        description="Create and manage email, SMS, and Zalo campaigns."
        action={{
          label: "Create Campaign",
          href: "/webapp/marketing/campaigns/new"
        }}
      />

      <CampaignList
        data={campaigns.docs}
        totalPages={campaigns.totalPages}
        currentPage={campaigns.page || 1}
      />
    </div>
  );
}
