import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const NotificationTemplates: CollectionConfig = {
  slug: 'notification-templates',
  admin: {
    useAsTitle: 'name',
    group: 'Marketing',
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Email', value: 'email' },
        { label: 'SMS', value: 'sms' },
        { label: 'Push Notification', value: 'push' },
        { label: 'Zalo', value: 'zalo' },
      ],
      required: true,
    },
    {
      name: 'trigger',
      type: 'select',
      options: [
        { label: 'Booking Created', value: 'booking_created' },
        { label: 'Booking Reminder (24h)', value: 'booking_reminder_24h' },
        { label: 'Booking Completed', value: 'booking_completed' },
        { label: 'Birthday', value: 'birthday' },
        { label: 'Anniversary', value: 'anniversary' },
        { label: 'Manual', value: 'manual' },
      ],
      required: true,
    },
    {
      name: 'subject',
      type: 'text',
      label: 'Subject (Email only)',
      admin: {
        condition: (data) => data.type === 'email',
      },
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Use {{name}}, {{time}}, {{service}} as placeholders.',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
};

export default NotificationTemplates;
