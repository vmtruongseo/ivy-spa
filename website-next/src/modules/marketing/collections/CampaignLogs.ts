import { CollectionConfig } from 'payload';

const CampaignLogs: CollectionConfig = {
  slug: 'campaign-logs',
  admin: {
    group: 'Marketing',
    useAsTitle: 'id',
    defaultColumns: ['campaign', 'customer', 'channel', 'status', 'sentAt'],
  },
  access: {
    read: () => true, // Staff can read
    create: () => false, // Only system creates logs
    update: () => false, // Logs are immutable
    delete: () => false,
  },
  fields: [
    {
      name: 'campaign',
      type: 'relationship',
      relationTo: 'campaigns',
      required: true,
      index: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      index: true,
    },
    {
      name: 'channel',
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
        { label: 'Queued', value: 'queued' },
        { label: 'Sent', value: 'sent' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Failed', value: 'failed' },
        { label: 'Opened', value: 'opened' },
        { label: 'Clicked', value: 'clicked' },
      ],
      defaultValue: 'queued',
      required: true,
      index: true,
    },
    {
      name: 'sentAt',
      type: 'date',
    },
    {
      name: 'error',
      type: 'textarea',
    },
    {
      name: 'messageId',
      type: 'text',
      admin: {
        description: 'External ID from provider (SendGrid, Twilio, etc.)',
      },
    },
  ],
};

export default CampaignLogs;
