import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getNotificationTemplate } from '@/actions/notification-templates';
import NotificationTemplateEditor from '../_components/NotificationTemplateEditor';

export const metadata: Metadata = {
  title: 'Edit Notification Template | Settings | IVY Beauty & Spa',
  description: 'Edit notification template',
};

export default async function EditNotificationTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const template = await getNotificationTemplate(resolvedParams.id);

  if (!template) {
    notFound();
  }

  return (
    <NotificationTemplateEditor mode="edit" initialData={template} />
  );
}
