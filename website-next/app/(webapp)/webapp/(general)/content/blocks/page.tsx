import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import BlockList from '@/app/(webapp)/webapp/(general)/content/blocks/BlockList';

export const dynamic = 'force-dynamic';

export default async function BlocksListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const search = resolvedSearchParams?.search || '';
  const limit = 20;

  const payload = await getPayloadClient();
  
  const blocks = await payload.find({
    collection: 'blocks',
    page,
    limit,
    sort: '-updatedAt',
    where: search ? {
      name: {
        contains: search,
      },
    } : undefined,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reusable Blocks"
        description="Manage reusable content blocks that can be used across multiple pages."
        action={{
          label: "Add Block",
          href: "/webapp/content/blocks/new"
        }}
      />

      <BlockList
        data={blocks.docs}
        totalPages={blocks.totalPages}
        currentPage={blocks.page || 1}
      />
    </div>
  );
}
