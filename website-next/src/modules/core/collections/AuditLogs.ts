import { CollectionConfig } from 'payload';

const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    group: 'System',
    useAsTitle: 'action',
    defaultColumns: ['action', 'collectionName', 'user', 'createdAt'],
  },
  access: {
    create: () => false, // Only created by system hooks
    update: () => false, // Immutable
    delete: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
    read: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'action',
      type: 'select',
      options: [
        { label: 'Create', value: 'create' },
        { label: 'Update', value: 'update' },
        { label: 'Delete', value: 'delete' },
        { label: 'Login', value: 'login' },
      ],
      required: true,
    },
    {
      name: 'collectionName',
      type: 'text',
      required: true,
    },
    {
      name: 'documentId',
      type: 'text',
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'changes',
      type: 'json',
      admin: {
        description: 'Snapshot of changes made',
      },
    },
    {
      name: 'ip',
      type: 'text',
    },
  ],
};

export default AuditLogs;
