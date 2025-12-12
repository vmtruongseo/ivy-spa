import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import MenuList from './MenuList';

export const dynamic = 'force-dynamic';

export default async function MenusListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const search = resolvedSearchParams?.search || '';
  const limit = 20;

  const payload = await getPayloadClient();
  
  const menus = await payload.find({
    collection: 'navigation',
    page,
    limit,
    depth: 1,
    sort: '-updatedAt',
    where: search ? {
      title: {
        contains: search,
      },
    } : undefined,
  });

  console.log('--- DEBUG MENUS LIST ---');
  menus.docs.forEach(m => {
    console.log(`Menu: ${m.title} (ID: ${m.id})`);
    console.log(`Items: ${m.items?.length}`);
    console.log(`Types: ${m.items?.map(i => i.type).join(', ')}`);
  });
  console.log('------------------------');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menus"
        description="Manage website navigation menus."
        action={{
          label: "Add Menu",
          href: "/webapp/content/menus/new"
        }}
      />

      <MenuList
        data={menus.docs}
        totalPages={menus.totalPages}
        currentPage={menus.page || 1}
      />
    </div>
  );
}
