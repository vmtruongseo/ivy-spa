import { CollectionConfig } from 'payload';
import { canReadRosters, isBranchManager, isAdmin } from '@/lib/access';

const Rosters: CollectionConfig = {
  slug: 'rosters',
  admin: {
    useAsTitle: 'id',
    group: 'HR',
    defaultColumns: ['staff', 'location', 'date', 'shift', 'status'],
  },
  access: {
    read: canReadRosters,
    create: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  indexes: [
    {
      fields: ['location', 'date'],
    },
    {
      fields: ['staff', 'date'],
    },
  ],
  fields: [
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
    },
    {
      name: 'shift',
      type: 'select',
      options: [
        { label: 'Morning (8:00 - 12:00)', value: 'morning' },
        { label: 'Afternoon (13:00 - 17:00)', value: 'afternoon' },
        { label: 'Evening (17:00 - 21:00)', value: 'evening' },
        { label: 'Full Day', value: 'full_day' },
      ],
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Present', value: 'present' },
        { label: 'Absent', value: 'absent' },
        { label: 'Leave', value: 'leave' },
      ],
      defaultValue: 'scheduled',
    },
    {
      name: 'checkInTime',
      type: 'date',
    },
    {
      name: 'checkOutTime',
      type: 'date',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
};

export default Rosters;
