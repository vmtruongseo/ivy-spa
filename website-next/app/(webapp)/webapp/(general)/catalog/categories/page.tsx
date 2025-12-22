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
  searchParams: Promise<{ page?: string; limit?: string; type?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limitParam = resolvedSearchParams?.limit;
  const limit = limitParam === 'all' ? 0 : (Number(limitParam) || 10);
  const typeFilter = resolvedSearchParams?.type;
  const payload = await getPayloadClient();

  // Construct where query
  const where: any = {};
  if (typeFilter) {
    if (typeFilter === 'service') {
      where['or'] = [{ type: { equals: 'service' } }, { type: { equals: 'both' } }];
    } else if (typeFilter === 'product') {
      where['or'] = [{ type: { equals: 'product' } }, { type: { equals: 'both' } }];
    } else if (typeFilter === 'both') {
      where['type'] = { equals: 'both' };
    }
  }

  const categories = await payload.find({
    collection: 'categories',
    where,
    limit: limitParam === 'all' ? 0 : limit,
    page: limitParam === 'all' ? undefined : page,
    pagination: limitParam !== 'all',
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
