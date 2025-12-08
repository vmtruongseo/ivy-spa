import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import TreatmentCourseList from './_components/TreatmentCourseList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Treatment Courses | EMR | IVY Beauty & Spa',
  description: 'Manage treatment courses and progress',
};

export default async function TreatmentCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const courses = await payload.find({
    collection: 'treatment-courses',
    limit,
    page,
    depth: 1,
    sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Treatment Courses"
        description="Manage treatment courses and track progress"
        action={{
          label: "New Course",
          href: "/webapp/emr/courses/new"
        }}
      />

      <TreatmentCourseList 
        data={courses.docs}
        totalPages={courses.totalPages}
        currentPage={courses.page || 1}
      />
    </div>
  );
}
