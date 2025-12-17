import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const CommunicationChannels: CollectionConfig = {
  slug: 'communication-channels',
  admin: {
    useAsTitle: 'name',
    group: 'CRM',
    defaultColumns: ['name', 'enabled', 'type'],
  },
  access: {
    read: () => true, // Public read needed for booking form
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Channel Name',
      admin: {
        description: 'e.g. Email, SMS, Zalo, Phone Call',
      },
    },
    {
      name: 'value',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'System value (slug), e.g. email, sms, zalo',
      },
      hooks: {
        beforeValidate: [
          ({ value }) => {
            if (value) return value.toLowerCase().replace(/\s+/g, '-');
            return value;
          },
        ],
      },
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Email', value: 'email' },
        { label: 'Phone/SMS', value: 'phone' },
        { label: 'Chat App', value: 'chat' },
        { label: 'Other', value: 'other' },
      ],
      required: true,
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
      label: 'Enabled',
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Sort order in dropdowns',
      },
    },
  ],
};

export default CommunicationChannels;
