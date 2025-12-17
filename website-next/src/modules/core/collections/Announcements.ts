import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager, isStaff } from '@/lib/access';

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  admin: {
    group: 'Core',
    useAsTitle: 'title',
    defaultColumns: ['title', 'priority', 'status', 'publishedDate'],
  },
  access: {
    read: isStaff, // All staff can read
    create: isAdminOrManager, // Only managers/admins can create
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'priority',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Normal', value: 'normal' },
        { label: 'Important', value: 'important' },
        { label: 'Urgent', value: 'urgent' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Archived', value: 'archived' },
      ],
    },
    {
      name: 'targetRoles',
      type: 'select',
      hasMany: true,
      defaultValue: ['staff', 'receptionist', 'manager'],
      options: [
        { label: 'Staff', value: 'staff' },
        { label: 'Receptionist', value: 'receptionist' },
        { label: 'Manager', value: 'manager' },
        { label: 'Admin', value: 'admin' },
      ],
    },
    {
      name: 'publishedDate',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }) => user?.id,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
  ],
};
