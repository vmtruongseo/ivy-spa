import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import TreatmentRecordList from './_components/TreatmentRecordList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Treatment Records | EMR | IVY Beauty & Spa',
  description: 'Clinical records and treatment notes.',
};

export default async function TreatmentRecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const records = await payload.find({
    collection: 'treatment-records',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Treatment Records"
        description="Clinical records and treatment notes"
        action={{
          label: "New Record",
          href: "/webapp/emr/records/new"
        }}
      />

      <TreatmentRecordList 
        data={records.docs}
        totalPages={records.totalPages}
        currentPage={records.page || 1}
      />
    </div>
  );
}
