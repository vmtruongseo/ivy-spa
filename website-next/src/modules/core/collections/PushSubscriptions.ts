import { CollectionConfig } from 'payload';

export const PushSubscriptions: CollectionConfig = {
  slug: 'push-subscriptions',
  admin: {
    group: 'Core',
    useAsTitle: 'endpoint',
  },
  access: {
    create: ({ req: { user } }) => !!user, // Logged in users can subscribe
    read: ({ req: { user } }) => user?.roles?.includes('admin') || false, // Only admins can read all
    update: ({ req: { user } }) => user?.roles?.includes('admin') || false,
    delete: ({ req: { user } }) => user?.roles?.includes('admin') || false,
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
