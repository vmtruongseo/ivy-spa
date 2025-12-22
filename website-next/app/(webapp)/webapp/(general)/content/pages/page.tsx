import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import PageList from './PageList';

export const dynamic = 'force-dynamic';

export default async function PagesListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; sort?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const query = resolvedSearchParams?.query || '';
  const sort = resolvedSearchParams?.sort || '-updatedAt';
  const limit = 20;

  const payload = await getPayloadClient();

  const pages = await payload.find({
    collection: 'pages',
    page,
    limit,
    sort,
    where: query ? {
      or: [
        {
          title: {
            contains: query,
          },
        },
        {
          slug: {
            contains: query,
          },
        },
      ],
    } : undefined,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pages"
        description="Manage static pages and their content."
        action={{
          label: "Add Page",
          href: "/webapp/content/pages/new"
        }}
      />

      <PageList
        data={pages.docs}
        totalPages={pages.totalPages}
        currentPage={pages.page || 1}
        totalItems={pages.totalDocs}
        itemsPerPage={pages.limit}
      />
    </div>
  );
}
