import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

const PerformanceReviews: CollectionConfig = {
  slug: 'performance-reviews',
  admin: {
    useAsTitle: 'id',
    group: 'HR',
    defaultColumns: ['staff', 'reviewer', 'period', 'overallScore'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.roles?.includes('admin') || user.roles?.includes('branch-manager')) return true;
      // Staff can read their own reviews
      return {
        staff: {
          equals: user.id,
        },
      };
    },
    create: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  fields: [
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Staff Member',
      filterOptions: {
        roles: {
          in: ['staff', 'doctor', 'nurse', 'receptionist'],
        },
      },
    },
    {
      name: 'reviewer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Reviewer',
      defaultValue: ({ user }: { user: any }) => user?.id,
    },
    {
      name: 'period',
      type: 'text',
      required: true,
      label: 'Review Period',
      admin: {
        placeholder: 'e.g., Q4 2025, November 2025',
      },
    },
    {
      name: 'reviewDate',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'metrics',
      type: 'group',
      label: 'Performance Metrics',
      fields: [
        {
          name: 'technicalSkill',
          type: 'number',
          min: 1,
          max: 5,
          label: 'Technical Skill (1-5)',
          required: true,
        },
        {
          name: 'customerService',
          type: 'number',
          min: 1,
          max: 5,
          label: 'Customer Service (1-5)',
          required: true,
        },
        {
          name: 'punctuality',
          type: 'number',
          min: 1,
          max: 5,
          label: 'Punctuality & Attendance (1-5)',
          required: true,
        },
        {
          name: 'teamwork',
          type: 'number',
          min: 1,
          max: 5,
          label: 'Teamwork (1-5)',
          required: true,
        },
        {
          name: 'salesPerformance',
          type: 'number',
          min: 1,
          max: 5,
          label: 'Sales Performance (1-5)',
          required: true,
        },
      ],
    },
    {
      name: 'kpiData',
      type: 'group',
      label: 'Quantitative Data (Auto-filled if available)',
      fields: [
        {
          name: 'revenueGenerated',
          type: 'number',
          label: 'Revenue Generated',
        },
        {
          name: 'bookingsCompleted',
          type: 'number',
          label: 'Bookings Completed',
        },
        {
          name: 'averageRating',
          type: 'number',
          label: 'Average Customer Rating',
        },
      ],
    },
    {
      name: 'overallScore',
      type: 'number',
      label: 'Overall Score (Calculated)',
      admin: {
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ data }) => {
            if (data?.metrics) {
              const { technicalSkill, customerService, punctuality, teamwork, salesPerformance } = data.metrics;
              const sum = (technicalSkill || 0) + (customerService || 0) + (punctuality || 0) + (teamwork || 0) + (salesPerformance || 0);
              return sum / 5;
            }
            return data?.overallScore;
          },
        ],
      },
    },
    {
      name: 'strengths',
      type: 'textarea',
      label: 'Key Strengths',
    },
    {
      name: 'improvements',
      type: 'textarea',
      label: 'Areas for Improvement',
    },
    {
      name: 'goals',
      type: 'textarea',
      label: 'Goals for Next Period',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Finalized', value: 'finalized' },
        { label: 'Acknowledged by Staff', value: 'acknowledged' },
      ],
      defaultValue: 'draft',
    },
  ],
};

export default PerformanceReviews;
