import { GlobalConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const WebAppMenu: GlobalConfig = {
  slug: 'webapp-menu',
  label: 'WebApp Menu Manager',
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Menu Items',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'path',
          type: 'text',
          required: true,
        },
        {
          name: 'icon',
          type: 'text',
          label: 'Lucide Icon Name',
        },
        {
          name: 'roles',
          type: 'select',
          hasMany: true,
          options: [
            { label: 'Admin', value: 'admin' },
            { label: 'Manager', value: 'manager' },
            { label: 'Staff', value: 'staff' },
            { label: 'Receptionist', value: 'receptionist' },
          ],
          defaultValue: ['admin', 'manager', 'staff'],
        },
        {
          name: 'isVisible',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
};

export default WebAppMenu;
