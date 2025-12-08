import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import BeautyJourneyList from './_components/BeautyJourneyList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Beauty Journeys | CRM | IVY Beauty & Spa',
  description: 'Track customer transformation journeys',
};

export default async function BeautyJourneysPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const journeys = await payload.find({
    collection: 'beauty-journeys',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Beauty Journeys"
        description="Track and showcase customer transformation journeys"
        action={{
          label: "New Journey",
          href: "/webapp/crm/beauty-journeys/new"
        }}
      />

      <BeautyJourneyList 
        data={journeys.docs}
        totalPages={journeys.totalPages}
        currentPage={journeys.page || 1}
      />
    </div>
  );
}
