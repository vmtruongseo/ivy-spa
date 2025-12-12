import { CollectionConfig } from 'payload';
import { User } from '@/payload-types';

export const CookieConsentLogs: CollectionConfig = {
  slug: 'cookie-consent-logs',
  admin: {
    useAsTitle: 'ipAddress',
    group: 'Audit Logs',
    defaultColumns: ['ipAddress', 'consentType', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }: { req: { user: User | null } }) => {
      if (user?.roles?.includes('admin')) return true;
      return false;
    },
    create: () => true, // Allow public creation (for logging from client)
    update: () => false, // Logs should be immutable
    delete: ({ req: { user } }: { req: { user: User | null } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'ipAddress',
      type: 'text',
      label: 'IP Address',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'userAgent',
      type: 'text',
      label: 'User Agent',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'consentType',
      type: 'select',
      options: [
        { label: 'All Accepted', value: 'all' },
        { label: 'Necessary Only', value: 'necessary' },
        { label: 'Custom', value: 'custom' },
        { label: 'Rejected', value: 'rejected' },
      ],
      required: true,
    },
    {
      name: 'preferences',
      type: 'json',
      label: 'Detailed Preferences',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'triggerAction',
      type: 'text',
      label: 'Trigger Action', // e.g., "banner_accept", "settings_save"
    },
    {
      name: 'sessionId',
      type: 'text',
      label: 'Session ID',
    },
  ],
};
