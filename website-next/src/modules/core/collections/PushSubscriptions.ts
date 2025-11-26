import { CollectionConfig } from 'payload';
import { canManageOwnSubscriptions } from '@/lib/access';

export const PushSubscriptions: CollectionConfig = {
  slug: 'push-subscriptions',
  admin: {
    group: 'Core',
    useAsTitle: 'endpoint',
  },
  access: {
    create: ({ req: { user } }) => !!user, // Logged in users can subscribe
    read: canManageOwnSubscriptions,
    update: canManageOwnSubscriptions,
    delete: canManageOwnSubscriptions,
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
    },
    {
      name: 'endpoint',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'keys',
      type: 'json',
      required: true,
    },
    {
      name: 'userAgent',
      type: 'text',
    },
    {
      name: 'platform',
      type: 'select',
      options: [
        { label: 'Mobile', value: 'mobile' },
        { label: 'Desktop', value: 'desktop' },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'lastSentAt',
      type: 'date',
      admin: {
        readOnly: true,
      },
    },
  ],
};
