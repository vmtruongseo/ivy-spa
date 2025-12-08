import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import KnowledgeBaseList from './_components/KnowledgeBaseList';

export default async function KnowledgeBasePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const kbItems = await payload.find({
    collection: 'knowledge-base',
    limit,
    page,
    sort: 'question',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        description="Manage Q&A for the AI Chatbot."
        action={{
          label: 'New Item',
          href: '/webapp/ai/knowledge-base/new',
        }}
      />

      <KnowledgeBaseList
        data={kbItems.docs}
        totalPages={kbItems.totalPages}
        currentPage={kbItems.page || 1}
      />
    </div>
  );
}
