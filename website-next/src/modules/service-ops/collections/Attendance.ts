import { CollectionConfig } from 'payload';
import { isAdmin, isSelfOrAdmin } from '@/lib/access';

const Attendance: CollectionConfig = {
  slug: 'attendance',
  admin: {
    group: 'Service Ops',
    useAsTitle: 'date',
    defaultColumns: ['staff', 'date', 'checkInTime', 'checkOutTime', 'status'],
  },
  access: {
    read: isSelfOrAdmin,
    create: isSelfOrAdmin,
    update: isSelfOrAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }: any) => user?.id,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString().split('T')[0],
    },
    {
      name: 'checkInTime',
      type: 'date',
      required: true,
    },
    {
      name: 'checkOutTime',
      type: 'date',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Present', value: 'present' },
        { label: 'Late', value: 'late' },
        { label: 'Absent', value: 'absent' },
        { label: 'Leave', value: 'leave' },
      ],
      defaultValue: 'present',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
    }
  ],
};

export default Attendance;
