import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import CategoryList from './_components/CategoryListClient';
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

  // Fetch stats for each category
  const stats: Record<string, { products: number; services: number }> = {};

  await Promise.all(categories.docs.map(async (cat: any) => {
    const [products, services] = await Promise.all([
      payload.count({
        collection: 'products',
        where: { category: { equals: cat.id } },
      }),
      payload.count({
        collection: 'services',
        where: { category: { equals: cat.id } },
      }),
    ]);

    stats[cat.id] = {
      products: products.totalDocs,
      services: services.totalDocs,
    };
  }));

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
        totalItems={categories.totalDocs}
        itemsPerPage={limit}
        stats={stats}
      />
    </div>
  );
}
