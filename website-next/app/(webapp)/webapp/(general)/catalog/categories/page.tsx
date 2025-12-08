import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import CategoryList from './_components/CategoryList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Categories | Catalog | IVY Beauty & Spa',
  description: 'Manage content and service categories',
};

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  const categories = await payload.find({
    collection: 'categories',
    limit,
    page,
    depth: 1,
    sort: 'order',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage content and service categories"
        action={{
          label: "Add Category",
          href: "/webapp/catalog/categories/new"
        }}
      />

      <CategoryList 
        data={categories.docs}
        totalPages={categories.totalPages}
        currentPage={categories.page || 1}
      />
    </div>
  );
}
