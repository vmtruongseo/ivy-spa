import { CollectionConfig } from 'payload';

const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  admin: {
    group: 'Marketing',
    useAsTitle: 'name',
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
        { label: 'Zalo', value: 'zalo' },
        { label: 'Push Notification', value: 'push' },
      ],
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
      ],
      defaultValue: 'draft',
    },
    {
      name: 'scheduledAt',
      type: 'date',
    },
    {
      name: 'subject',
      type: 'text',
      admin: {
        condition: (data) => data.type === 'email',
      },
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
    },
    {
      name: 'targetAudience',
      type: 'select',
      options: [
        { label: 'All Customers', value: 'all' },
        { label: 'VIP Members', value: 'vip' },
        { label: 'Inactive (>30 days)', value: 'inactive' },
      ],
      defaultValue: 'all',
    },
    {
      name: 'stats',
      type: 'group',
      fields: [
        { name: 'sentCount', type: 'number', defaultValue: 0 },
        { name: 'deliveredCount', type: 'number', defaultValue: 0 },
        { name: 'openCount', type: 'number', defaultValue: 0 },
        { name: 'clickCount', type: 'number', defaultValue: 0 },
        { name: 'failedCount', type: 'number', defaultValue: 0 },
      ],
      admin: {
        readOnly: true,
      },
    },
  ],
};

export default Campaigns;
