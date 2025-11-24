import { CollectionConfig } from 'payload';
import { NotificationService } from '../services/NotificationService';

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: {
    group: 'Core',
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'status', 'sentAt'],
  },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' || operation === 'update') {
          // Auto-set status based on scheduling type
          if (data.scheduling?.type === 'scheduled' && data.scheduling?.scheduledFor) {
            data.status = 'scheduled';
          } else if (data.scheduling?.type === 'immediate') {
            data.status = 'sent';
          }
        }
        return data;
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (doc.status === 'sent') {
          // Prevent re-sending if already sent (unless explicitly forced, which we don't handle yet)
          if (operation === 'update' && previousDoc?.status === 'sent') {
            return;
          }

          try {
            const service = new NotificationService(req.payload);
            await service.dispatch(doc);
            req.payload.logger.info(`Notification ${doc.id} dispatched successfully.`);
          } catch (error) {
            req.payload.logger.error({ err: error }, `Failed to dispatch notification ${doc.id}`);
          }
        }
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => !!user,
    create: ({ req: { user } }) => user?.roles?.includes('admin') || user?.roles?.includes('manager') || false,
    update: ({ req: { user } }) => user?.roles?.includes('admin') || false,
    delete: ({ req: { user } }) => user?.roles?.includes('admin') || false,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 500,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'System', value: 'system' },
        { label: 'Marketing', value: 'marketing' },
        { label: 'Transactional', value: 'transactional' },
      ],
      defaultValue: 'marketing',
    },
    {
      name: 'targetType',
      type: 'select',
      required: true,
      defaultValue: 'broadcast',
      options: [
        { label: 'Broadcast (All Users)', value: 'broadcast' },
        { label: 'Specific Roles', value: 'role' },
        { label: 'Specific Users', value: 'user' },
      ],
    },
    {
      name: 'targetRoles',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Manager', value: 'manager' },
        { label: 'Receptionist', value: 'receptionist' },
        { label: 'Staff', value: 'staff' },
        { label: 'Customer', value: 'customer' },
      ],
      admin: {
        condition: (data, siblingData) => siblingData?.targetType === 'role',
      },
    },
    {
      name: 'targetUsers',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      admin: {
        condition: (data, siblingData) => siblingData?.targetType === 'user',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
        { label: 'Scheduled', value: 'scheduled' },
      ],
      defaultValue: 'sent',
    },
    {
      name: 'sentAt',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'clicks',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'deliveryStats',
      type: 'json',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'scheduling',
      type: 'group',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Immediate', value: 'immediate' },
            { label: 'Scheduled', value: 'scheduled' },
            { label: 'Recurring', value: 'recurring' },
          ],
          defaultValue: 'immediate',
        },
        {
          name: 'scheduledFor',
          type: 'date',
          admin: {
            condition: (data, siblingData) => siblingData?.type === 'scheduled',
          },
        },
        {
          name: 'recurrence',
          type: 'select',
          options: [
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
          ],
          admin: {
            condition: (data, siblingData) => siblingData?.type === 'recurring',
          },
        },
      ],
    },
  ],
};
