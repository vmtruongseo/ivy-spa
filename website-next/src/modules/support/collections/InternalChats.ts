import { CollectionConfig } from 'payload';
import { isStaff, isAdmin } from '@/lib/access';

const InternalChats: CollectionConfig = {
  slug: 'internal-chats',
  admin: {
    group: 'Support Center',
    useAsTitle: 'id',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text', 
      admin: {
        condition: (data) => data.type === 'group' || data.type === 'department'
      }
    },
    {
      name: 'department',
      type: 'select',
      options: [
        { label: 'General', value: 'general' },
        { label: 'Sales', value: 'sales' },
        { label: 'Support', value: 'support' },
        { label: 'Technical', value: 'technical' },
        { label: 'Management', value: 'management' },
      ],
      admin: {
        condition: (data) => data.type === 'department'
      }
    },
    {
      name: 'participants',
      type: 'relationship',
      relationTo: 'staff',
      hasMany: true,
      required: true,
      index: true,
    },
    {
      name: 'type',
      type: 'select',
      options: ['direct', 'group', 'department'],
      defaultValue: 'direct',
      required: true,
    },
    {
      name: 'lastMessage',
      type: 'text',
    },
    {
      name: 'lastMessageAt',
      type: 'date',
    }
  ]
};

export default InternalChats;
