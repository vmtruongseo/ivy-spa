import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import NotificationTemplatesList from './_components/NotificationTemplatesList';

export const metadata: Metadata = {
  title: 'Notification Templates | Settings | IVY Beauty & Spa',
  description: 'Manage email, SMS, and push notification templates',
};

export default async function NotificationTemplatesPage({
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
    where.name = {
      contains: query,
    };
  }

  if (filter && filter !== 'all') {
    // Filter by channel presence
    where.channels = {
      contains: filter,
    };
  }

  const templates = await payload.find({
    collection: 'notification-templates',
    limit,
    page,
    depth: 1,
    sort,
    where,
  });

  return (
    <NotificationTemplatesList templates={templates} />
  );
}
