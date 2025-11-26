import { CollectionConfig } from 'payload';
import { canReadMedicalRecords, isAdmin } from '@/lib/access';

const TreatmentCourses: CollectionConfig = {
  slug: 'treatment-courses',
  labels: {
    singular: 'Treatment Course',
    plural: 'Treatment Courses',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Service Ops',
    defaultColumns: ['title', 'customer', 'status', 'progress'],
  },
  versions: {
    drafts: false, // Không cần bản nháp, nhưng cần lưu lịch sử thay đổi
    maxPerDoc: 50, // Lưu 50 phiên bản gần nhất
  },
  access: {
    read: canReadMedicalRecords,
    create: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Course Title', // e.g., "Acne Treatment Plan - Q4 2025"
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      index: true,
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Related Service/Package',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Planned', value: 'planned' },
        { label: 'Active', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'On Hold', value: 'on-hold' },
      ],
      defaultValue: 'planned',
      required: true,
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
    },
    {
      name: 'endDate',
      type: 'date',
      label: 'Expected End Date',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'totalSessions',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
        },
        {
          name: 'completedSessions',
          type: 'number',
          defaultValue: 0,
          min: 0,
        },
      ],
    },
    {
      name: 'frequency',
      type: 'text',
      label: 'Frequency (e.g., Every 2 weeks)',
    },
    {
      name: 'notes',
      type: 'richText',
      label: 'Clinical Goals & Notes',
    },
    {
      name: 'schedule',
      type: 'array',
      label: 'Planned Schedule',
      fields: [
        {
          name: 'sessionNumber',
          type: 'number',
        },
        {
          name: 'plannedDate',
          type: 'date',
        },
        {
          name: 'status',
          type: 'select',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Booked', value: 'booked' },
            { label: 'Completed', value: 'completed' },
            { label: 'Skipped', value: 'skipped' },
          ],
          defaultValue: 'pending',
        },
        {
          name: 'booking',
          type: 'relationship',
          relationTo: 'bookings',
          label: 'Linked Booking',
        },
      ],
    },
  ],
};

export default TreatmentCourses;
