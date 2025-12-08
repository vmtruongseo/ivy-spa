import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import ChannelList from './_components/ChannelList';

export default async function ChannelsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const channels = await payload.find({
    collection: 'channel-configs',
    limit,
    page,
    sort: 'platform',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Channel Configurations"
        description="Manage integration settings for Zalo, Facebook, and other channels."
        action={{
          label: 'New Channel',
          href: '/webapp/support/channels/new',
        }}
      />

      <ChannelList
        data={channels.docs}
        totalPages={channels.totalPages}
        currentPage={channels.page || 1}
      />
    </div>
  );
}
