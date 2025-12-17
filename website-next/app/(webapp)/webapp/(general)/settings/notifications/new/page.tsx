import React from 'react';
import { Metadata } from 'next';
import NotificationTemplateEditor from '../_components/NotificationTemplateEditor';

export const metadata: Metadata = {
  title: 'New Notification Template | Settings | IVY Beauty & Spa',
  description: 'Create a new notification template',
};

export default function NewNotificationTemplatePage() {
  return (
    <NotificationTemplateEditor mode="create" />
  );
}
