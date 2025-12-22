import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import FAQList from './_components/FAQList';

export const dynamic = 'force-dynamic';

export default async function FAQsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 20; // Higher limit for FAQs

  const payload = await getPayloadClient();
  const faqs = await payload.find({
    collection: 'faqs',
    page,
    limit,
    sort: 'order', // Sort by order field
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="FAQs"
        description="Manage frequently asked questions."
        action={{
          label: "Add FAQ",
          href: "/webapp/content/faqs/new"
        }}
      />

      <FAQList
        data={faqs.docs}
        totalPages={faqs.totalPages}
        currentPage={faqs.page || 1}
        totalItems={faqs.totalDocs}
      />
    </div>
  );
}
