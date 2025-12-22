import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import InstructionsList from './_components/InstructionsList';

export const metadata: Metadata = {
  title: 'Instructions | Content | IVY Beauty & Spa',
  description: 'Manage pre/post-treatment instructions',
};

export default async function InstructionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    q?: string;
    filter?: string;
    sort?: string;
  }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const query = resolvedSearchParams?.q || '';
  const filter = resolvedSearchParams?.filter || '';
  const sort = resolvedSearchParams?.sort || '-createdAt';

  const payload = await getPayloadClient();

  const where: any = {};

  if (query) {
    where.title = {
      contains: query,
    };
  }

  if (filter && filter !== 'all') {
    where.type = {
      equals: filter,
    };
  }

  const instructions = await payload.find({
    collection: 'instructions',
    limit,
    page,
    depth: 1,
    sort,
    where,
  });

  // Fetch services and categories for bulk assignment
  const { docs: services } = await payload.find({
    collection: 'services',
    limit: 1000,
    depth: 0,
    select: { title: true, name: true },
    where: { isInternal: { not_equals: true } }
  });

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 1000,
    depth: 0,
    select: { name: true },
  });

  return (
    <InstructionsList
      instructions={instructions}
      allServices={services.map((s: any) => ({ id: s.id, label: s.title || s.name || s.id }))}
      allCategories={categories.map((c: any) => ({ id: c.id, label: c.name || c.id }))}
    />
  );
}
