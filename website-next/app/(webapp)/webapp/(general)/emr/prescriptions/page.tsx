import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import PrescriptionList from './_components/PrescriptionList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Prescriptions | EMR | IVY Beauty & Spa',
  description: 'Manage medical prescriptions',
};

export default async function PrescriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const prescriptions = await payload.find({
    collection: 'prescriptions',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        description="Manage medical prescriptions for customers"
        action={{
          label: "New Prescription",
          href: "/webapp/emr/prescriptions/new"
        }}
      />

      <PrescriptionList 
        data={prescriptions.docs}
        totalPages={prescriptions.totalPages}
        currentPage={prescriptions.page || 1}
      />
    </div>
  );
}
