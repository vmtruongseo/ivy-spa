import { CollectionConfig } from 'payload';

const NotificationTemplates: CollectionConfig = {
  slug: 'notification-templates',
  admin: {
    useAsTitle: 'name',
    group: 'Settings',
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
    delete: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Template Name',
    },
    {
      name: 'triggerEvent',
      type: 'select',
      required: true,
      options: [
        { label: 'Booking Confirmation', value: 'booking-confirmation' },
        { label: 'Reminder (24h)', value: 'booking-reminder-24h' },
        { label: 'Reminder (3h)', value: 'booking-reminder-3h' },
        { label: 'Aftercare', value: 'booking-completed' },
        { label: 'Review Request', value: 'review-request' },
        { label: 'Booking Cancelled', value: 'booking-cancelled' },
        { label: 'Booking Rescheduled', value: 'booking-rescheduled' },
        { label: 'Birthday', value: 'birthday' },
        { label: 'Manual Trigger', value: 'manual' },
      ],
    },
    {
      name: 'applyTo',
      type: 'select',
      required: true,
      defaultValue: 'global',
      options: [
        { label: 'Global (All Services)', value: 'global' },
        { label: 'Specific Categories', value: 'category' },
        { label: 'Specific Services', value: 'service' },
      ],
    },
    {
      name: 'relatedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'Service Categories',
      admin: {
        condition: (data) => data?.applyTo === 'category',
      },
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Specific Services',
      admin: {
        condition: (data) => data?.applyTo === 'service',
      },
    },
    {
      name: 'channels',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Email', value: 'email' },
        { label: 'SMS', value: 'sms' },
        { label: 'Push Notification', value: 'push' },
        { label: 'Zalo', value: 'zalo' },
      ],
      defaultValue: ['email'],
    },
    {
      name: 'emailSubject',
      type: 'text',
      label: 'Email Subject',
      admin: {
        condition: (data) => data?.channels?.includes('email'),
      },
    },
    {
      name: 'emailContent',
      type: 'richText',
      label: 'Email Content',
      admin: {
        condition: (data) => data?.channels?.includes('email'),
      },
    },
    {
      name: 'smsContent',
      type: 'textarea',
      label: 'SMS Content',
      admin: {
        condition: (data) => data?.channels?.includes('sms'),
      },
    },
    {
      name: 'pushTitle',
      type: 'text',
      label: 'Push Notification Title',
      admin: {
        condition: (data) => data?.channels?.includes('push'),
      },
    },
    {
      name: 'pushContent',
      type: 'textarea',
      label: 'Push Notification Body',
      admin: {
        condition: (data) => data?.channels?.includes('push'),
      },
    },
    {
      name: 'zaloContent',
      type: 'textarea',
      label: 'Zalo Message Content',
      admin: {
        condition: (data) => data?.channels?.includes('zalo'),
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Active',
      defaultValue: true,
    },
  ],
};

export default NotificationTemplates;
