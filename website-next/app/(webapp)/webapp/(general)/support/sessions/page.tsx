import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import SessionList from './_components/SessionList';

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const sessions = await payload.find({
    collection: 'chat-sessions',
    limit,
    page,
    depth: 2,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chat Sessions"
        description="Manage customer support chat sessions."
      />

      <SessionList
        data={sessions.docs}
        totalPages={sessions.totalPages}
        currentPage={sessions.page || 1}
      />
    </div>
  );
}
