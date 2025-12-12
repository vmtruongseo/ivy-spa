import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

export const ConsentLogs: CollectionConfig = {
  slug: 'consent-logs',
  admin: {
    group: 'System',
    useAsTitle: 'ip',
    defaultColumns: ['ip', 'user', 'preferences', 'createdAt'],
  },
  access: {
    read: isAdmin,
    create: () => true, // Allow public creation via API/Action
    update: () => false, // Logs should be immutable
    delete: isAdmin,
  },
  fields: [
    {
      name: 'ip',
      type: 'text',
      label: 'IP Address',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: false,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'preferences',
      type: 'group',
      fields: [
        {
          name: 'essential',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'analytics',
          type: 'checkbox',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'marketing',
          type: 'checkbox',
          admin: {
            readOnly: true,
          },
        },
      ],
    },
    {
      name: 'consentId',
      type: 'text',
      label: 'Consent ID',
      admin: {
        description: 'Unique ID for this consent session (from cookie)',
        readOnly: true,
      },
    },
  ],
};
