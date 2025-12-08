import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import CannedResponseList from './_components/CannedResponseList';

export default async function CannedResponsesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const responses = await payload.find({
    collection: 'canned-responses',
    limit,
    page,
    sort: 'shortcut',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Canned Responses"
        description="Manage quick replies for support chat"
        action={{
          label: 'New Response',
          href: '/webapp/support/canned-responses/new',
        }}
      />

      <CannedResponseList
        data={responses.docs}
        totalPages={responses.totalPages}
        currentPage={responses.page || 1}
      />
    </div>
  );
}
