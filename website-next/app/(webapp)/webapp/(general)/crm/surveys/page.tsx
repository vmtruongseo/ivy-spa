import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import SurveyList from './_components/SurveyList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Surveys | CRM | IVY Beauty & Spa',
  description: 'Customer feedback and surveys',
};

export default async function SurveysPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const surveys = await payload.find({
    collection: 'surveys',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Surveys"
        description="View customer feedback and survey responses"
      />

      <SurveyList 
        data={surveys.docs}
        totalPages={surveys.totalPages}
        currentPage={surveys.page || 1}
      />
    </div>
  );
}
